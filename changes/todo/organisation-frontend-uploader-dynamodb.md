# Organisation frontend uploader has no DynamoDB session

Local frontend tests against `waste-organisation-frontend` fail the spreadsheet upload and update scenarios. Login and the API-code scenarios pass. Chrome shows "Sorry, there is a problem with the service | Report receipt of waste" instead of the upload or update page.

The frontend calls `http://cdp-uploader:7337/initiate` and gets 500. From cdp-uploader 1.33.0 the upload session is stored in DynamoDB, not Redis. `repos/waste-organisation-frontend/compose.yml` sets `S3_ENDPOINT` and `SQS_ENDPOINT` to `http://localstack:4566` on `cdp-uploader` and does not set `DYNAMODB_ENDPOINT`. The uploader default is `http://localhost:4566`. Inside that container, localhost is the uploader, so `/initiate` logs `ECONNREFUSED`.

`compose-github.override-zap.yml` does set `DYNAMODB_ENDPOINT: http://localstack:4566`, but only on `cdp-defra-id-stub`. The same file turns DynamoDB on in LocalStack (`SERVICES: s3,sqs,sns,firehose,dynamodb`) and sets `LOCALSTACK_HOST: localstack:4566`. `compose.yml` otherwise sets `LOCALSTACK_HOST: 127.0.0.1`, which makes LocalStack advertise queue hosts such as `sqs.eu-west-2.127.0.0.1`. `compose/start-localstack-dynamodb.sh` creates `cdp-defra-id-stub-registrations` only. It does not create the uploader table.

Pointing the uploader at LocalStack is not enough on its own. With `DYNAMODB_ENDPOINT=http://localstack:4566` and no table, `/initiate` returns `ResourceNotFoundException: Cannot do operations on a non-existent table` from `DynamoDbService.storeUploadDetails`. The default table name is `cdp-uploader-session` (`AWS_DYNAMODB_TABLE_NAME`). The hash key is the string `id`. The TTL attribute is `expiresAt`.

Creating that table made `POST /initiate` return 201. The same frontend run then passed both spreadsheet scenarios: 27 passing in `User_Journeys.feature`. That extra Compose setting was removed and the stack was recreated with only `compose.yml`, `compose-github.override.yml`, and `compose-github.override-zap.yml`. The two spreadsheet steps failed again: 21 passing, 2 failing. `AnalyseZapReport.feature` stayed skipped because the tests run with `PROXY_MODE=off`.

The container still exits 1 after the tests because `report:publish` requires `RESULTS_OUTPUT_S3_PATH`. That is [optional-test-publish](optional-test-publish.md).

## Done when

A fresh `docker compose -f compose.yml -f compose-github.override.yml -f compose-github.override-zap.yml up -d --wait` gives `cdp-uploader` `DYNAMODB_ENDPOINT=http://localstack:4566` and creates `cdp-uploader-session` in LocalStack, with string hash key `id` and TTL `expiresAt`. `POST /initiate` returns 201, and the spreadsheet upload and update scenarios pass.
