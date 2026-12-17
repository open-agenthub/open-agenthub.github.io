# Quickstart k3s version

For new Linux clusters, the installer pins `v1.36.8+k3s1`. A fixed version lets installation
continue when the release channel is unavailable. Set `AGENTHUB_K3S_VERSION` to test a specific
version. Installing into an existing cluster leaves its runtime unchanged.

## Postgres stays in recovery after a node restart

This check is for cluster administrators in both Community and Enterprise editions. On some
Ubuntu nodes the bundled Postgres can stay in crash recovery for more than ten minutes.
The backend stays unready and running sessions cannot resume. Stopping a session or shutting
down a backend may also hang.

On the affected node, check the kernel setting and the current boot’s audit messages.

```sh
sysctl kernel.apparmor_restrict_unprivileged_unconfined
sudo journalctl -k -b | grep 'apparmor="DENIED" operation="signal"'
```

A value of `1` alone is normal. Look for entries like this one at the time of the stall.

```text
apparmor="DENIED" operation="signal" ... profile="cri-containerd.apparmor.d" ... comm="postgres" ... signal=urg peer="cri-containerd.apparmor.d//&unconfined"
```

Older runtime profiles can block signals between processes in the same container. Postgres
uses these signals to wake its checkpointer. The same issue can affect the backend and agent
processes. If the setting is absent or the log shows a different peer, investigate the pod
events, storage and database logs before attributing the delay to this issue.

### Restore signal delivery

Keep AppArmor enabled and leave the sysctl at `1`. For an existing cluster, back up persistent
data and schedule node maintenance. Follow the [k3s upgrade procedure](https://docs.k3s.io/upgrades/manual)
to install a compatible release with the corrected profile on every node that can run these
pods. The quickstart version above includes the fix. Follow the supported minor version sequence.
For other runtimes, ask the cluster administrator to verify that the default profile permits
signals to its own stacked peer. A chart upgrade alone cannot update a node profile.

Reboot updated nodes during maintenance to load the new policy and recreate workloads.
A single-node installation will be unavailable during this step. With the default namespace,
check recovery using the following commands.

```sh
kubectl -n agenthub wait --for=condition=Ready pod/postgres-0 --timeout=120s
kubectl -n agenthub exec postgres-0 -- psql -U agenthub -d agenthub -Atc 'select pg_is_in_recovery()'
kubectl -n agenthub rollout status deployment/agenthub-backend
```

Expect `f` from the bundled primary. Skip the first two commands for an external database.
Check the new kernel log for repeated denials and send a follow-up message to a recovered
session. Recovery time also depends on storage and how much database work needs replaying.

## Testing a new pin

Change the default in `install.sh`. Dispatch the main repository’s Quickstart install workflow
with `installer_ref` set to the website commit, `block_k3s_channel=true` and
`prove_outage_recovery=true`. Require installation, smoke tests, outage recovery and upgrade
in place to pass before merging. Normal runs use the published installer.
