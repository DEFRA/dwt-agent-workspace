# Minute latency spikes in perf-test

Open. On CDP, the external API update path waits for about 1 to 2 seconds once a minute, then returns to about 100ms. The cause is not settled. The next run is a throwaway k6 profile with two requests on the same `waste-movement-external-api` task: the update, which `waste-movement-backend` stores in Mongo, and `GET /reference-data/ewc-codes`, which stores nothing.

## What we see

15 September 2026, external API update load, spike, and stress. The slow seconds sit on the wall clock, about `:02` to `:04`, with gaps of 59 to 61 seconds. Stress started at 12:35:08 UTC and the first slow second was 12:36:04. Load skipped one minute. Max wait in those seconds is about 1.2s to 2.5s.

`http_req_waiting` matches `http_req_duration`. Connection, TLS, and send stay in milliseconds, so k6 is waiting on the service. The k6 summary hides it: stress median about 100ms, p95 about 230ms, max about 2.6s. Read the per-second series.

```mermaid
flowchart LR
  fast["most seconds about 100ms"] --> stall[":02 to :04 wait 1 to 2s"]
  stall --> fast
```

k6 and the UAT receive tests call only `waste-movement-external-api`. The `apiCode` is a field on the body. UAT creates the organisation and that code on `waste-organisation-backend` first. k6 reuses the `API_CODE` already configured for the run and does not call the organisation service itself. On each receive the external API exchanges the code for the organisation, removes `apiCode` from the body, and `waste-movement-backend` stores the movement in Mongo and writes the audit. Create also calls `waste-tracking-id-backend` `GET /next` for the `wasteTrackingId` before that store. Create answers `201` with `wasteTrackingId`. Update answers `200`.

```mermaid
sequenceDiagram
  participant k6
  participant externalApi as wasteMovementExternalApi
  participant org as wasteOrganisationBackend
  participant tracking as wasteTrackingIdBackend
  participant movement as wasteMovementBackend
  participant mongo as Mongo
  k6->>externalApi: POST /movements/receive with apiCode
  externalApi->>org: exchange apiCode for the organisation
  externalApi->>tracking: GET /next
  externalApi->>movement: store the movement
  movement->>mongo: write the movement
  k6->>externalApi: PUT /movements/id/receive with apiCode
  externalApi->>org: exchange apiCode for the organisation
  externalApi->>movement: store the update
  movement->>mongo: write the update
```

Client-sync on 19 November 2026 does not show this minute mark. Those requests are lighter and from another day, and they do use Mongo. Larger spikes on the half hour and the hour have also been reported. The reports we have cover ten minutes, so those longer clocks are still unmeasured.

Amir ran the same load locally and did not see the minute spikes. That run was one instance. Perf-test uses three. It also had no sidecars, no perf-test Mongo host, no organisation service, no tracking-id, and no proxy, so it shows the stall needs something that exists on CDP. A run of k6 from a laptop, against CDP, still showed the minute mark. That run was more erratic and the tests failed. Where k6 is launched does not explain it.

The same comparison with JMeter stayed within about 100ms for the external API and client-sync. k6 has no dispatch clock that lands once a minute. A later external-api image looked flat in the k6 summary, which is the view that hides this tail. The first guess was an ECS scheduled task, and CDP does not show those. The results were sent to Edin, to be raised at tech guild before asking the CDP team.

## The clock that fits

The services on this path do not publish custom CloudWatch metrics. `waste-movement-external-api` writes its metrics as log lines, and `ENABLE_METRICS=true` in its perf-test env is not read. `waste-movement-backend` does not emit them. `waste-organisation-backend` and `waste-tracking-id-backend` define a metrics helper that nothing in the service calls. Each task still runs the CloudWatch agent, which publishes CPU, memory, and network. That is not an application metrics flush once a minute. Silencing the logs was the first idea, and it does not touch the 60 second clock below.

[DEFRA/cdp-platform-documentation#519](https://github.com/DEFRA/cdp-platform-documentation/pull/519) (`spikes/cloudwatch.md`) describes a Prometheus-to-CloudWatch bridge on the Mongo host. Every 60 seconds it scrapes `http://localhost:9216/metrics`, tens of thousands of metrics. That is the documented clock on the Mongo path. It is not proved: client-sync uses Mongo and did not show the mark on 19 November.

Other regular work does not land on the same wall-clock second. The health check is every 30 seconds and too small to explain a 2 second stall. Audit Firehose rolls at 64 MiB or 90 seconds. The backend audit logger uses its own pino destination, which is a steady cost.

Ask CDP to pause the scrape only after a run shows the stall is downstream of the external API task.

## Next step

Add `PROFILE=minute-stall` to `repos/dwt-perf-tests`. Leave `external-api` and `all` unchanged. One script, ten minutes, two scenarios on the same external API task. No latency threshold. Checks only confirm the status each request should return. Same Cognito client and `API_CODE` as `external-api`. Delete the profile after the trace has been read.

```mermaid
flowchart LR
  runner["k6, 10 minutes"]
  subgraph task ["waste-movement-external-api task"]
    direction TB
    update["Update, 100 VUs: POST and PUT /movements/receive"]
    reference["Reference, 5 per second: GET /reference-data/ewc-codes"]
  end
  runner --> update
  runner --> reference
  update --> store["waste-movement-backend stores the movement in Mongo"]
  reference --> memory["EWC list in memory"]
```

- **update** — the existing stress shape: 1 minute ramp to 100 VUs, 9 minute hold, create then update, existing think time. Record create and update separately. Create also calls `waste-tracking-id-backend`.
- **reference** — `GET /reference-data/ewc-codes` with the JWT and no API code, 5 requests per second. The list is built in memory. It does not call `waste-movement-backend` and it does not touch Mongo. It still shares the task and the sidecars.

The portal uploads HTML only, and the dashboard's `http_req_duration` series mixes every request. Give each request its own waiting-time trend, tagged with the UTC second of the response, and write `/reports/minute-stall-trace.html` plus the same table on stdout: for each second `00` to `59`, the sample count, p95, and max. Log a `STALL` line for any wait of 400ms or more, with the request, status, wait, and ISO time. Log every reference sample so a fast `:02` is visible too.

```mermaid
flowchart TD
  trace["Wait time by second of the minute"]
  trace --> ewc{"GET /reference-data/ewc-codes slow at that second?"}
  ewc -->|yes| notMongo["Not Mongo. That request stores nothing, so the wait is in the shared task."]
  ewc -->|no| receive{"The update slow around :02?"}
  receive -->|yes| mongoSlow["Mongo is the slow part. The update stores the movement and the reference does not."]
  receive -->|no| unknown["This run does not show the stall. The cause is still unknown."]
```

Both requests share the `waste-movement-external-api` task. Only the update reaches `waste-movement-backend` and Mongo. A slow reference means the stall is in that shared task, so the Mongo host scrape is the wrong layer. A fast reference and a slow update means the stall is on the request that stores the movement. Neither slow means this run did not reproduce the pattern.

## Done when

The minute-stall profile has been run on perf-test, the trace has been read, and there is a written decision: take the Mongo host scrape to CDP, look at the external API task, or record that the pattern did not reproduce.
