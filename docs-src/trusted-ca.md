# Your organisation's certificate authority

Cluster operators on both Community and Enterprise can add a private CA for internal Git
servers, package mirrors, web apps and identity providers. Certificate verification stays on.
Choose a shared bundle if the backend and all session workloads should trust the same roots.
Use existing ConfigMaps to limit trust to one side or supply different roots.

## Before you start

Use only public CA certificates in PEM format. Include the root and any required intermediate
certificates. **Never include a private key.** Anyone who can read the ConfigMap or the Helm
release values can read the inline certificates.

For sessions, the init container builds a bundle from your CA and the public roots in
`agent.gitCloneImage`. This image must be available even for sessions without a repository
and in helper namespaces, which have no image pull secret. Its public roots may differ from
those in the agent or helper image.

## Share one bundle with the backend and sessions

Add the following to your Helm values and replace the placeholder with the complete base64
body of your CA certificate. For multiple certificates, repeat the entire block under `pem`.

```yaml
trustedCa:
  pem: |
    -----BEGIN CERTIFICATE-----
    <certificate body>
    -----END CERTIFICATE-----
```

Alternatively, add `--set-file trustedCa.pem=./company-ca.pem` to your usual Helm install
or upgrade command. Clear both `agent.trustedCaConfigMap` and `backend.trustedCaConfigMap`
if previously set, including when reusing release values. Helm rejects mixed sources.
It checks certificate block formatting. It cannot verify that the certificates are valid
or that they issued your server certificate.

Helm creates a ConfigMap named `<release>-trusted-ca` with the key `ca.crt` in the release
and sessions namespaces. If they coincide, it creates one map. The backend uses the bundle
for outbound TLS, including identity provider discovery. Session workloads use it as shown below.

## Use existing ConfigMaps

Leave `trustedCa.pem` empty. For session workloads, create a map in your sessions namespace.

```bash
kubectl -n agenthub-sessions create configmap company-ca --from-file=ca.crt=./company-ca.pem
```

Reference the map in your Helm values and upgrade the release.

```yaml
agent:
  trustedCaConfigMap: company-ca
```

For backend trust, create a map with the same key in the release namespace and set
[`backend.trustedCaConfigMap`](/chart-values#backend-private-ca-trust) to its name.
You can set either reference independently.

## Rotate certificates

Update the inline bundle and upgrade the release. Helm rolls the backend automatically.
For an externally managed backend map, restart the backend after updating the map.
For either method, pause and resume running sessions, restart the integrated browser and
recreate helpers so they pick up the new roots.

## Where it is configured

| Where | How |
|---|---|
| Agent container | A merged bundle (the clone image's public roots plus your CA) at `/etc/agenthub/ca-bundle/ca-certificates.crt`, and `SSL_CERT_FILE`, `REQUESTS_CA_BUNDLE`, `CURL_CA_BUNDLE` and `GIT_SSL_CAINFO` pointing at it. `NODE_EXTRA_CA_CERTS` points at your `ca.crt`. |
| Repository clone at session start | `GIT_SSL_CAINFO` on the merged bundle, so a repository on your own Git server can be cloned over HTTPS. |
| Helper containers | The same bundle under `/etc/agenthub/ca-bundle` and the same five variables. |
| Integrated browser | Chromium's `CACertificates` policy, as a managed policy the page cannot change. |

In the agent container this covers curl, git, Python (`urllib`, `requests`, `pip`), Node.js and
other tools that read these variables. Java and Go tools were not tested.

## Limits

- **Java** keeps its own keystore. Point it at a truststore yourself, for example with
  `-Djavax.net.ssl.trustStore`.
- **Tools with a built-in certificate store** that ignore the variables above do not see your CA.
- **Helper containers** trust your CA only as far as the software in the image honours the
  variables. A helper that sets one of them itself in `env` keeps its own value.
- A ConfigMap whose `ca.crt` contains no certificate stops the session from starting, with a
  message saying so. A missing ConfigMap stops sessions and helpers from starting.

Up to release 1.29.0, `agent.trustedCaConfigMap` was used by Node.js only.
