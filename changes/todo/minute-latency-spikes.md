# Minute latency spikes in perf-test

Open. The k6 suite on CDP shows a short stall once a minute on the external API update path. The cause is not settled. The next step is a throwaway k6 profile that splits the stall from the external API task, the organisation lookup, and the movement backend.

## The issue

Perf-test runs of `dwt-perf-tests` against the waste movement external API go quiet for about one to two seconds, once a minute, then return to a median of about 100ms. The slow requests are waiting on the service. Connection, TLS, and send stay in milliseconds, and `http_req_waiting` matches `http_req_duration`.

A k6 summary hides it. Update stress on 15 September 2026 reports a median of about 100ms, a p95 of about 230ms, and a max of about 2.6s. The once-a-minute shape is only visible in the per-second series.

The Slack note of 9 December 2026 also describes larger spikes on the half hour and the hour. The HTML reports we have are ten minutes long, so they cannot show those longer clocks. Treat the half-hour and hour spikes as reported, and still unmeasured in these files.

## How it appears

The clock is wall time, not a timer that starts with the test or the container.

External API update, 15 September 2026, from `.tmp/update-load.html`, `.tmp/update-spike.html`, and `.tmp/update-stress.html`:

- Update stress started at 12:35:08 UTC. The slow seconds are 12:36:04, then about :02 or :03 through 12:45:03. The gaps are 59 to 61 seconds. Max waiting in those seconds is about 1.2s to 2.5s. One extra slow second at 12:41:33 is a single half-minute and does not repeat.
- Update load started at 12:16:01 UTC and spikes around :02. One minute, 12:21, does not spike.
- Update spike started at 12:26:05 UTC. It has the load-phase peaks and some of the same minute marks. One p99 reaches about 3s at 12:30:04.

The request that stalls is create-then-update: `POST /movements/receive`, then `PUT /movements/{id}/receive`. The API code is in the body, so the external API calls waste-organisation-backend (`GET /organisation/{apiCode}`, uncached) and then waste-movement-backend, which writes Mongo and writes an audit log.

Client-sync on 19 November 2026 (`.tmp/client-sync-load.html`, `.tmp/client-sync-spike.html`, `.tmp/client-sync-stress.html`) does not show this regular minute mark. Median there is about 17ms, and only a few seconds exceed 500ms. One of those is 13:00:03. Those runs are a different day and a much lighter request, and they do use Mongo.

## What has been said so far

The Slack summary in `.tmp/slack/perf-test-spike-summary` (9 December 2026) is the starting note:

- The same minute spikes showed up when the tests were run from a laptop. That run was more erratic and the tests failed. Where k6 runs from is not the cause.
- k6 was compared with JMeter. External API and client-sync stay within about 100ms of each other. JMeter averages scenarios together. k6 reports each scenario on its own.
- The working theory then was something in the CDP host, possibly an ECS scheduled task. CDP hides ECS, so that could not be checked from the service repos.
- Results had been sent to Edin. The plan was to raise it at tech guild before asking the CDP team.
- A later external-api image looked clean in the k6 summary. That summary is the view that hides the tail.

Amir ran the same load locally on one instance. Perf-test uses three. The local run did not show the minute spikes. That run also dropped the sidecars, the perf-test Mongo host, the organisation service, tracking-id, the proxy, and the three-task layout. A flat local run means the stall needs something that exists on CDP. It does not name which piece.

The first suggestion was a CloudWatch hotfix: feature branches on waste-movement-backend and waste-movement-external-api to silence logs, then the GitHub Publish Hot Fix actions. That was set aside. These services do not emit CloudWatch EMF. The external API "metrics" are `logger.info`. `ENABLE_METRICS=true` in the perf-test env is unused. `dwt-client-sync` registers `@defra/cdp-metrics` and never calls it. `waste-tracking-id-backend` and `waste-organisation-backend` define a metrics counter and nothing in `src` calls it.

CDP tenant and platform docs, including `repos/cdp-platform-documentation/spikes/cloudwatch.md`, were read after that:

- A CDP task is the app plus three sidecars that share the CPU: Nginx, Fluent Bit, and the CloudWatch agent. Sidecars are sized at about 0.07 vCPU in the ordinary case.
- Fluent Bit ships stdout to OpenSearch and `audit` logs to Firehose. Firehose rolls at 64 MiB or 90 seconds, whichever comes first. That is not a wall-clock `:02`. A full OpenSearch buffer returns HTTP 408. Fluent Bit retries twice.
- The health check is `curl /health` every 30 seconds with a 5 second timeout. That is twice a minute and too small for a 2 second stall of the request path.
- waste-movement-backend writes the audit log through `@defra/cdp-auditing` on its own pino destination, separate from the app logger. CDP's auditing guide says those destinations should be shared, or large JSON lines interleave and break Fluent Bit. That is a steady cost, not a clock that lands on `:02` for tests that started at `:01` and at `:08`.
- The documented 60 second clock that sits on the Mongo path is the host Prometheus-to-CloudWatch bridge. It scrapes `http://localhost:9216/metrics` every 60 seconds, and the scrape is tens of thousands of metrics. The same note says waste-movement-backend has about 450 CloudWatch metrics in dev. Current source does not emit those. They are the agent, or metrics still inside CloudWatch's retention window.
- Nginx's public-frontend rate limit is 1000 requests per second per host. These APIs are in the protected zone, and the stress run is about 100 requests per second. Mongo recycle is 60 to 90 days. The client-sync Cognito cron defaults to midnight and is not overridden in perf-test. The client-name cache is 15 minutes.

September logs are past the six-week OpenSearch retention. The 19 November client-sync logs may still be there as of 9 December.

## Where that leaves it

The useful fact is a wall-clock stall at about `:02` on the external API update path, visible as waiting time. The Mongo host scrape is the documented 60 second clock that matches that shape. It is not proved. Client-sync uses Mongo and did not show the mark on 19 November. The local run changed too many things at once.

Silence the app logs, or ask CDP to pause the scrape, only after a run that can tell those apart. The stall has to be downstream of the external API task before the scrape is the thing to take to CDP.

## Next step

Add a deletable profile to `repos/dwt-perf-tests`. Keep it out of `external-api` and `all`. One script, three scenarios, ten minutes, same external API task. No latency threshold, so the stall does not fail the run. Checks only confirm each probe hit the status it should.

- **update** — the existing update stress shape: 1 minute ramp to 100 VUs, then a 9 minute hold. Create then update, with the existing think time. Record create and update separately. Create also calls tracking-id.
- **reference** — `GET /reference-data/ewc-codes` with the JWT and no API code, 5 requests per second. The handler builds the list in memory from `validEwcCodes`. No organisation call, no movement backend, no Mongo. It still shares the task and the sidecars.
- **org-only** — `POST /movements/receive` with `{ "apiCode": "<API_CODE>" }` and no other fields, 5 requests per second. The organisation lookup runs in `onPostAuth` when `apiCode` is in the body. Validation then fails, because the receive schema requires `dateTimeReceived`, `wasteItems`, `carrier`, `receiver`, and `receipt`, and the create handler never runs. Expect 400. A beta-2 body is the wrong control: `POST /beta-2/movements` has no payload schema and would proxy to the movement backend. A 402 means the organisation service rejected the code and this probe did not stop at validation.

The portal uploads HTML only, and the dashboard's `http_req_duration` series mixes every request. Give each probe its own waiting-time trend, tagged with the UTC second of the response (`00` to `59`), and write `/reports/minute-stall-trace.html` plus the same table on stdout. Rows are the second of the minute. Columns are sample count, p95 waiting, and max waiting. Also log a `STALL` line for any wait of 400ms or more, with the probe, status, waiting time, and the ISO timestamp, so one bad minute is visible when the pooled second would hide it. Log every reference and org-only sample. Five per second is small enough to show a fast `:02`.

How to read the trace:

- Update slow around `:02` and reference fast: the stall is downstream of the external API task.
- Org-only slow as well: the organisation lookup is enough.
- Org-only fast and update slow: the movement-backend path, including its Mongo write.
- Reference slow in the same second: the task or the front door.
- Nothing slow: this run did not reproduce the pattern.

Wire it as `PROFILE=minute-stall` in `entrypoint.sh`, `run-perf-test.sh`, and the README. Leave `all` unchanged. Same Cognito client and `API_CODE` as `external-api`. Delete the folder and that profile case when the run has been read.

Approach CDP about the Mongo host scrape only if update stalls at about `:02` and the reference GET does not. If both stall, the scrape is the wrong layer. If neither stalls, the September pattern is not present in that window.

## Done when

The minute-stall profile has been run on perf-test, the trace has been read, and there is a written decision: take the Mongo host scrape to CDP, look at the external API task, or record that the pattern did not reproduce.
