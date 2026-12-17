# Running

`PROFILE` selects the scenario scripts in `entrypoint.sh`. The repository README lists each profile and its pass mark. The pass mark in code is the profile file under `scenarios/lib/profiles/`. When the README and that file disagree, follow the file.

`baselineOptions` in `scenarios/lib/profiles/external-api.js` is 1 user and 1 iteration. A request over the threshold fails. The check pass rate must be above 99%. Beta-2 uses a 2 second threshold. `nfr-cap-10` is 300 users, a 5 minute ramp and a 25 minute hold. It fails when more than 1% of requests take 5 seconds or longer (`p(99)<5000` in `scenarios/lib/profiles/nfr-cap-10.js`). The comment above that constant still says 3000 ms.

Configuration is the process environment. Copy `.env.example` to `.env` for a local run. Do not read `.env`, and do not commit it. `scenarios/lib/env.js` reads the variables. `ENVIRONMENT=local` calls the external API at `http://localhost:3001` and the waste-movement backend at `http://localhost:3002`, unless a base URL override is set. Any other environment calls `https://waste-movement-external-api.api.{env}.cdp-int.defra.cloud` for the external API.

Profiles that call the external API need Cognito, including `ENVIRONMENT=local`. `getCognitoAccessToken` in `scenarios/lib/auth/cognito-auth.js` fails when the client id, secret, or token URL is missing. A beta journey takes one token in `setup()` and sends the organisation code as `x-api-code`. Phase 1 sends that code in the body. Payloads are the generators under `scenarios/lib/data/`.

This workspace starts the suite with the `docker_test` tools. `use-mcp` says what those tools do. The repository helper `run-perf-test.sh` builds the image and runs it with `docker`. Reports land in `./reports/` on the host. `reports/` is gitignored apart from `reports/.gitkeep`.
