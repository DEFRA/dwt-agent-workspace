---
root: false
targets:
  - '*'
description: >-
  Read when setting, copying, or recording a CDP service secret. Covers
  Secrets Manager and copying a key between services.
globs: []
cursor:
  alwaysApply: false
  description: >-
    Read when setting, copying, or recording a CDP service secret. Covers
    Secrets Manager and copying a key between services.
---
# CDP secrets

A value that is safe to store in git goes in [cdp-app-config](https://github.com/DEFRA/cdp-app-config). A secret stays out of that repository, out of git, out of Jira, and out of a release note. Name the variable, the service, and the environment. Do not write the value. What a release note writes about a secret is the Jira release description rule. Which key a service-to-service credential uses is the service-to-service auth rule.

Each service has one secret in AWS Secrets Manager. The secret id is `cdp/services/<service>`. Add and change keys on that service's Secrets tab in the CDP portal for that environment: `https://portal.cdp-int.defra.cloud/services/<service>/secrets`. Read a secret from the CDP terminal for that service in that environment. `$SERVICE` in that terminal is the service name.

Where the terminal can read the secret, such as pre-prod, copy a key from the service that already has it:

```bash
aws secretsmanager get-secret-value --secret-id "cdp/services/$SERVICE" --query SecretString --output text | jq
```

Add the same key and value on the service that needs it.

Prod cannot read the current secret from the terminal. Set a new value there. When that secret is a service-to-service credential, generate the new pair with the service-to-service auth rule and set it in ext-test first, then in prod.

Redeploy each service that received a new value before it uses the new key.
