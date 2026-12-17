# Test entrypoints always publish

`docker_test_start` runs `./entrypoint.sh`. `digital-waste-tracking-uat` and `digital-waste-tracking-fe-uat` then run `npm test` and `npm run report:publish`. `report:publish` exits when `RESULTS_OUTPUT_S3_PATH` is unset, so a local run fails after the tests. `dwt-perf-tests` publishes only when that variable is set.

## Done when

The UAT and frontend entrypoints finish a local run without publishing. Publishing still runs when `RESULTS_OUTPUT_S3_PATH` is set.
