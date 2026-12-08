---
name: generate-service-auth
description: Generate a service-to-service Basic auth password and the base64 ACCESS_CRED value for a CDP service. Use when the user asks to create, roll, or generate a service auth secret, ACCESS_CRED, or SERVICE_AUTH_PASSWORD.
---
# Generate service auth

Generates one Basic auth pair for a caller. The password and the base64 value are secrets. Show them to the user. Do not write them into git, Jira, a release note, or `.tmp`.

Which variable gets each value is [service-to-service-auth](references/service-to-service-auth.md). Where the value is stored in CDP is [use-cdp-secrets](../use-cdp-secrets/SKILL.md).

`waste-organisation-backend` uses a `WASTE_CLIENT_AUTH_*` pre-shared key. Do not run this script for that key. [service-to-service-auth](references/service-to-service-auth.md) says how that key works.

## Parameters

`args` is the username the caller sends. That is the service name, such as `waste-movement-api`, unless `SERVICE_AUTH_USERNAME` is set to something else.

## Steps

1. Read [service-to-service-auth](references/service-to-service-auth.md) and take the password variable and the `ACCESS_CRED_*` key from it.

2. Generate the pair. The script prints `Password` and `Base64Credential`. It does not write a file.

   ```bash
   node .agents/skills/generate-service-auth/scripts/generate-service-auth.js <service-name>
   ```

3. Tell the user which service gets `Password` and which services get `Base64Credential`. When the secret is for prod, set it in ext-test first. [use-cdp-secrets](../use-cdp-secrets/SKILL.md) says to redeploy after the secret changes.

## Scripts

| Script                       | Purpose                                      |
| ---------------------------- | -------------------------------------------- |
| `generate-service-auth.js`   | Print `Password` and `Base64Credential`      |
