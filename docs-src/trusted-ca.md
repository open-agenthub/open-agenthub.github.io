# Your organisation's certificate authority

If your Git server, package mirror, object storage or internal web apps use certificates issued
by your organisation's own CA, sessions have to trust that CA. One chart value makes every
session-side container trust it: the agent container, the repository clone at session start,
helper containers started with `container_run`, and the integrated browser.

**Edition:** Community · **Who:** cluster operators (chart value)

Your CA is trusted **in addition to** the public certificate authorities, never instead of them.
Certificate checks stay switched on everywhere.

## Set it up

1. Put the PEM certificates of your CA — root and, if needed, intermediates, no private keys —
   into a ConfigMap in the sessions namespace, under the key `ca.crt`:

   ```bash
   kubectl -n agenthub-sessions create configmap company-ca --from-file=ca.crt=./company-ca.pem
   ```

2. Name it in your values and upgrade the release:

   ```yaml
   agent:
     trustedCaConfigMap: company-ca
   ```

3. Pause and resume running sessions, and restart their browser. The setting applies when a
   session pod or a browser starts; running programs do not reload their trust store.

Updating the certificates later works the same way: replace the ConfigMap, then pause and resume.

## What trusts it

| Where | How |
|---|---|
| Agent container | A merged bundle (public roots plus your CA) at `/etc/agenthub/ca-bundle/ca-certificates.crt`, and `SSL_CERT_FILE`, `REQUESTS_CA_BUNDLE`, `CURL_CA_BUNDLE` and `GIT_SSL_CAINFO` pointing at it. `NODE_EXTRA_CA_CERTS` points at your `ca.crt`. |
| Repository clone at session start | `GIT_SSL_CAINFO` on the merged bundle, so a repository on your own Git server clones over HTTPS. |
| Helper containers | The same bundle under `/etc/agenthub/ca-bundle` and the same five variables. |
| Integrated browser | Chromium's `CACertificates` policy, as a managed policy the page cannot change. |

In the agent container this covers curl, git, Python (`urllib`, `requests`, `pip`), Node.js (the
agent CLIs as well) and other tools that read these variables. Java and Go tools were not tested.

## Limits

- **Java** keeps its own keystore. Point it at a truststore yourself, for example with
  `-Djavax.net.ssl.trustStore`.
- **Tools with a built-in certificate store** that ignore the variables above do not see your CA.
- **Helper containers** trust your CA only as far as the software in the image honours the
  variables. A helper that sets one of them itself in `env` keeps its own value. The public roots
  in a helper's bundle come from the clone image (`agent.gitCloneImage`), not from the helper image.
- The merged bundle is built by a small init container in `agent.gitCloneImage`, so that image
  has to be pullable from your cluster even for sessions without a repository — including in
  helper namespaces, which have no image pull secret.
- A ConfigMap whose `ca.crt` contains no certificate stops the session from starting, with a
  message saying so. A missing ConfigMap stops sessions and helpers from starting.

## Related settings

- `backend.trustedCaConfigMap` makes the **backend** trust a private CA, for example for your
  identity provider. It is a separate ConfigMap in the release namespace; see
  [Chart values](/chart-values#backend-private-ca-trust).
- Up to release 1.29.0, `agent.trustedCaConfigMap` was used by Node.js only.
