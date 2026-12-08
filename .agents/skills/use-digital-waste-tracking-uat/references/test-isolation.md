# Test Isolation & Parallel Execution

- **Test Independence**: Each test should be independent and runnable in isolation
- **Parallel-Safe**: Tests should be safe for parallel execution
- **No Shared Test Data**: Do not share mutable payloads or results between tests. The run's organisation and API code are shared on purpose (see jest-setup.md)
- **Fresh Test Data**: Each test should generate fresh test data in `beforeEach` (see test-data.md for details)
- **Resource Cleanup**: Let Jest handle cleanup automatically
- **API Clients**: Create `globalThis.apis` in `beforeEach()` and close it in `afterEach()` (see jest-setup.md)
