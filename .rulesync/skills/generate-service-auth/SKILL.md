---
name: generate-service-auth
description: Generate a service-to-service Basic auth password and the base64 ACCESS_CRED value for a CDP service. Use when the user asks to create, roll, or generate a service auth secret, ACCESS_CRED, or SERVICE_AUTH_PASSWORD.
targets:
  - '*'
---
# Generate service auth

Generates one Basic auth pair for a caller. The password and the base64 value are secrets. Show them to the user. Do not write them into git, Jira, a release note, or `.tmp`.

Which variable gets each value is the service-to-service auth rule. Where the value is stored in CDP is the CDP secrets rule.

`waste-organisation-backend` uses a `WASTE_CLIENT_AUTH_*` pre-shared key. Do not run this script for that key. The service-to-service auth rule says how that key works.

## Parameters

`args` is the username the caller sends. That is the service name, such as `waste-movement-api`, unless `SERVICE_AUTH_USERNAME` is set to something else.

## Steps

1. Read the service-to-service auth rule and take the password variable and the `ACCESS_CRED_*` key from it.

2. Generate the pair. The script prints `Password` and `Base64Credential`. It does not write a file.

   ```bash
   node .cursor/skills/generate-service-auth/scripts/generate-service-auth.js <service-name>
   ```

3. Tell the user which service gets `Password` and which services get `Base64Credential`. When the secret is for prod, set it in ext-test first. The CDP secrets rule says to redeploy after the secret changes.

## Scripts

| Script                       | Purpose                                      |
| ---------------------------- | -------------------------------------------- |
| `generate-service-auth.js`   | Print `Password` and `Base64Credential`      |
