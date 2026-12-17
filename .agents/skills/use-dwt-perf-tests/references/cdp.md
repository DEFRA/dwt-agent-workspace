# CDP

`dwt-perf-tests` is a k6 suite. A push to `main` publishes the image. [publish.yml](../../../../repos/dwt-perf-tests/.github/workflows/publish.yml) runs `DEFRA/cdp-build-action/build@main`. The CDP Portal runs that image. Set `PROFILE` and the secrets for that profile, and choose the target environment. The repository README lists the environments. They are `local`, `dev`, `test`, `perf-test`, and `ext-test`.

The entrypoint writes one HTML file per scenario under `reports/`, then `reports/index.html` for pass or fail. The scenario file holds the graphs. The index file holds the status. When `RESULTS_OUTPUT_S3_PATH` is set, the entrypoint uploads `index.html` and the scenario HTML files. The portal shows those files.

CDP stops a test run at 2 hours. The NFR register records that limit. This suite has no soak profile. Keep a run inside the limit.

A long run that keeps writing the same kind of data has taken down MongoDB nodes on the shared cluster. The platform runbook is [mongo-cluster-node-recovery-high-load.md](../../../../repos/cdp-platform-documentation/runbooks/mongo-cluster-node-recovery-high-load.md). A 1 user baseline does not do that.

This suite measures how the service responds. Whether a beta payload is valid belongs to the UAT pack in `repos/digital-waste-tracking-uat`. Beta bodies in this suite follow those generators.
