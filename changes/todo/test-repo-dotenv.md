# Test repositories should take a passed-in .env

`docker_test_start` builds the Dockerfile and runs that image. It mounts `.env` and `env.sh` into the image working directory when those files exist, sources them, then runs `./entrypoint.sh`. The entrypoint scripts do not read a passed-in `.env` themselves. `source:clean:test:report` in `digital-waste-tracking-uat` still sources `env.sh`.

Each test repository should read a `.env` passed into the test run.

## Done when

`digital-waste-tracking-uat`, `digital-waste-tracking-fe-uat`, and `dwt-perf-tests` read a `.env` passed into the test run. The test commands no longer source `env.sh`.
