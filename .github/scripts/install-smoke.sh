#!/usr/bin/env bash
# Checks that install.sh left a working Open AgentHub behind.
#
# `helm --wait` already blocks until the pods report ready, so repeating that would assert
# almost nothing. What it cannot tell us is whether the thing actually serves: a chart change
# that renames a service, moves a port or breaks the backend's database wiring leaves every
# pod healthy and the product unusable. So the last two checks talk to it over the network.
#
# Called as: install-smoke.sh <kube-context>
# The open-agenthub repository runs this against the chart from its own checkout, which is how
# a chart change gets caught before it reaches the published quickstart.
set -euo pipefail

CTX="${1:?usage: install-smoke.sh <kube-context>}"
NS="${AGENTHUB_NAMESPACE:-agenthub}"
RELEASE="${AGENTHUB_RELEASE:-agenthub}"
KCTL="kubectl --context $CTX -n $NS"

say() { printf '  [smoke] %s\n' "$*"; }
fail() { printf '  [smoke] FAILED: %s\n' "$*" >&2; exit 1; }

# --- The release itself ---------------------------------------------------------
status="$(helm --kube-context "$CTX" -n "$NS" status "$RELEASE" -o json 2>/dev/null \
  | sed -n 's/.*"status":"\([a-z-]*\)".*/\1/p' | head -1)"
[ "$status" = "deployed" ] || fail "helm release $RELEASE is \"${status:-missing}\", not deployed"
say "helm release $RELEASE is deployed"

# --- Workloads ------------------------------------------------------------------
# By name would mean editing this file whenever the chart grows a component, and a component
# that silently stopped being deployed would still pass. Everything the release created has
# to be ready instead.
deployments="$($KCTL get deploy -o name 2>/dev/null || true)"
[ -n "$deployments" ] || fail "no deployments in namespace $NS"
$KCTL wait --for=condition=Available --timeout=10m $deployments \
  || fail "not every deployment became available"
say "deployments available: $(echo "$deployments" | tr '\n' ' ')"

for sts in $($KCTL get statefulset -o name 2>/dev/null || true); do
  $KCTL rollout status "$sts" --timeout=5m || fail "$sts did not become ready"
done

# --- It actually answers ---------------------------------------------------------
# From inside the cluster rather than through a port-forward: a forward that dies mid-request
# fails the run for a reason that has nothing to do with the chart.
#
# Retried rather than asked once. "Available" on a Deployment only means the pod is running,
# and the frontend carries no readiness probe — nginx may not have bound its port yet when the
# first request arrives. A smoke test that races is worse than none, because the failure looks
# like a broken chart.
#
# The answer is read from the log of the finished pod. Attached to the pod instead, kubectl can come
# too late for a container that ends at once, and then an answer that did arrive is lost.
#
# With a key secret given, the request carries that Secret's API key. The probe pod reads it from
# the Secret itself, so the key never appears on a command line, in the pod's arguments or in
# this job's log.
REQUEST='
      set --
      [ -z "$AGENTHUB_API_KEY" ] || set -- -H "Authorization: Bearer $AGENTHUB_API_KEY"
      http=$(curl -sS -o /tmp/answer -w "%{http_code}" --max-time 20 "$@" "$URL" 2>/tmp/error)
      echo "curl exit $?, HTTP $http"
      cat /tmp/error
      head -c 20000 /tmp/answer 2>/dev/null || true'

# ask <name> <url> [secret]: one request. Leaves everything it printed in $out and the status in $code.
out='' code=''
ask() {
  local pod="smoke-$1-$$" url="$2" secret="${3:-}" env=''
  [ -z "$secret" ] || env="
    - name: AGENTHUB_API_KEY
      valueFrom: { secretKeyRef: { name: $secret, key: api-key } }"
  out="$($KCTL create -f - 2>&1 <<EOF
apiVersion: v1
kind: Pod
metadata: { name: $pod }
spec:
  restartPolicy: Never
  containers:
  - name: curl
    image: curlimages/curl:8.11.1
    env:
    - { name: URL, value: "$url" }$env
    command:
    - sh
    - -c
    - |$REQUEST
EOF
)" || { code=''; return 0; }
  if $KCTL wait --for=jsonpath='{.status.phase}'=Succeeded "pod/$pod" --timeout=60s >/dev/null 2>&1; then
    out="$($KCTL logs "$pod" 2>&1 || true)"
  else
    out="the probe pod did not finish: $($KCTL get pod "$pod" -o jsonpath='{.status.phase} {.status.containerStatuses[*].state}' 2>&1 || true)"
  fi
  code="$(printf '%s\n' "$out" | sed -n '1s/^curl exit [0-9]*, HTTP \([0-9]*\)$/\1/p')"
  $KCTL delete pod "$pod" --ignore-not-found --wait=false >/dev/null 2>&1 || true
}
# One line for each try, so that a run that only needed a moment can be told from one that never got an answer.
tried() { say "$1, attempt $2: $(printf '%s\n' "$out" | head -n 1)"; }
# The whole last output: when this fires, the status alone hides why.
show_last() {
  printf '  [smoke] last output:\n%s\n' "$(printf '%s' "$out" | head -c 2000)" >&2
  $KCTL get endpoints -o wide >&2 2>/dev/null || true
}

probe() {
  local name="$1" url="$2" expect="$3" secret="${4:-}" attempt=0
  while [ $attempt -lt 20 ]; do
    attempt=$((attempt + 1))
    ask "$name-$attempt" "$url" "$secret"
    [ "$code" = "$expect" ] && { say "$name answered HTTP $code (attempt $attempt)"; return 0; }
    tried "$name" "$attempt"
    sleep 5
  done
  show_last
  fail "$name never answered HTTP $expect ($url)"
}

# Since open-agenthub#324 an install without OIDC is guarded by an API key the chart generates
# into the Secret agenthub-api-key: an anonymous read has to be refused, and the key has to get
# through. A 200 without the key would mean the install is open to anyone who can reach it.
#
# Which rule applies is decided by the running backend (/api/config authMode), not by the chart.
# A chart can generate the Secret while it still deploys a released backend from before the key,
# which ignores it, and a chart-only check would then fail every chart PR until the new images
# exist. A backend without authMode is such an older one, and there was no login then.
config_url="http://$RELEASE-backend.$NS.svc.cluster.local/api/config"
config=''
for attempt in 1 2 3 4 5 6; do
  ask "config-$attempt" "$config_url"
  case "$code $out" in '200 '*'"version"'*) config="$out"; break ;; esac
  tried config "$attempt"
  sleep 5
done
[ -n "$config" ] || { show_last; fail "the backend never answered $config_url"; }
api="http://$RELEASE-backend.$NS.svc.cluster.local/api/sessions"
case "$config" in
  *'"authMode":"apiKey"'*)
    $KCTL get secret agenthub-api-key >/dev/null 2>&1 || fail "the backend wants an API key, but there is no agenthub-api-key Secret"
    probe backend-anonymous "$api" 401
    probe backend "$api" 200 agenthub-api-key
    ;;
  *'"authMode"'*)
    # insecureDev or oidc: the quickstart sets neither, so either one means it is broken.
    fail "the quickstart backend is not in API-key mode: $(printf '%s' "$config" | sed -n 's/.*"authMode":"\([a-zA-Z]*\)".*/\1/p')"
    ;;
  *)
    say "backend from before the API key (no authMode): expecting the old open API"
    probe backend "$api" 200
    ;;
esac
probe frontend "http://$RELEASE-frontend.$NS.svc.cluster.local/" 200

say "all checks passed"
