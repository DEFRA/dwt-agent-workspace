---
root: false
targets:
  - '*'
description: >-
  Read when creating or rolling a service-to-service credential. Covers
  ACCESS_CRED, SERVICE_AUTH_PASSWORD, and the organisation pre-shared key.
globs: []
cursor:
  alwaysApply: false
  description: >-
    Read when creating or rolling a service-to-service credential. Covers
    ACCESS_CRED, SERVICE_AUTH_PASSWORD, and the organisation pre-shared key.
---
# Service-to-service auth

Where a secret is stored, and that a prod terminal cannot read the current value, is the CDP secrets rule. This rule says which key each service reads. Do not write the value.

## Basic auth

`waste-tracking-id-backend`, `waste-movement-api`, `waste-movement-backend`, and `dwt-client-sync` check callers with `basicAuth(getEnvVars('ACCESS_CRED_'))` from `@defra/waste-movement-utils`. The check compares `base64(<username>=<password>)` with each `ACCESS_CRED_*` value. The caller sends a normal Basic header, `base64(<username>:<password>)`.

The caller stores the raw password. The username defaults to the service name.

| Caller | Password | Username | Default username |
| --- | --- | --- | --- |
| `waste-movement-api` | `SERVICE_AUTH_PASSWORD_WASTE_MOVEMENT_API` | `SERVICE_AUTH_USERNAME_WASTE_MOVEMENT_API` | `waste-movement-api` |
| `waste-movement-backend` | `SERVICE_AUTH_PASSWORD_WASTE_MOVEMENT_BACKEND` | `SERVICE_AUTH_USERNAME_WASTE_MOVEMENT_BACKEND` | `waste-movement-backend` |
| `waste-movement-external-api` | `SERVICE_AUTH_PASSWORD` | `SERVICE_AUTH_USERNAME` | `waste-movement-external-api` |
| `digital-waste-tracking-admin-ui` | `SERVICE_AUTH_PASSWORD` | `SERVICE_AUTH_USERNAME` | `digital-waste-tracking-admin-ui` |

`waste-tracking-id-backend` and `dwt-client-sync` check `ACCESS_CRED_*`. They do not send a service password.

`waste-movement-external-api` sends `SERVICE_AUTH_PASSWORD` and does not check `ACCESS_CRED_*`. Callers of the external API use their own client credentials.

`digital-waste-tracking-admin-ui` checks a person with `USER_BASIC_AUTH_*`, the same `base64(<username>=<password>)` comparison. That is the admin login. A service credential stays in `ACCESS_CRED_*`.

The receiver's key is `ACCESS_CRED_` plus the username in uppercase, with hyphens replaced by underscores. The username `waste-movement-api` is the key `ACCESS_CRED_WASTE_MOVEMENT_API`. Put that key on each service in the receiver list that this caller calls.

Generate the password and the base64 value with the generate-service-auth skill. The argument is the username the caller sends. The skill scripts rule says how that script is run.

`Password` goes on the caller, in the password variable from the table. `Base64Credential` goes on each receiver as `ACCESS_CRED_<SERVICE>`. When prod cannot read the current secret, set the new pair in ext-test first, then in prod.

## Organisation pre-shared key

`waste-organisation-backend` and `waste-organisation-frontend` are the Waste Operator Enablement services in this workspace. They do not use `ACCESS_CRED_*` or `SERVICE_AUTH_PASSWORD` for the call between them.

`waste-organisation-backend` treats every `WASTE_CLIENT_AUTH_*` value as a pre-shared key. A request is accepted when `x-auth-token` equals one of those values, or when the password in an `Authorization: Basic` header equals one of those values. The comparison is the raw password. It is not `base64(<username>=<password>)`.

`waste-organisation-frontend` sends `BACKEND_API_PRESHARED_KEY` in `x-auth-token`. That value equals one of the backend's `WASTE_CLIENT_AUTH_*` values.

`digital-waste-tracking-admin-ui` calls the organisation backend with its Basic header. The organisation backend checks the password only, so that password equals a `WASTE_CLIENT_AUTH_*` value on the organisation backend. The same admin UI calls `dwt-client-sync`, which checks `ACCESS_CRED_*` and needs the base64 form from the Basic auth section.

`waste-movement-external-api` sends the same `SERVICE_AUTH_PASSWORD` to `waste-organisation-backend`. That password equals a `WASTE_CLIENT_AUTH_*` value there. The base64 form is `ACCESS_CRED_WASTE_MOVEMENT_EXTERNAL_API` on `waste-tracking-id-backend`, `waste-movement-backend`, and `dwt-client-sync`.

Generate-service-auth builds the Basic auth pair. It does not build a `WASTE_CLIENT_AUTH_*` key.
