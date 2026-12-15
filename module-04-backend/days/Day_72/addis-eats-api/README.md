# Day 69 â€“ API Regression Testing

## 1. Overview

This project focuses on automated API regression testing for the Addis Eats API using Postman and Postman CLI. The goal is to verify that important API endpoints continue working correctly after changes to the application.

## 2. Tools and Technologies

- **NestJS:** Backend API
- **Postman:** API request creation and organization
- **Postman CLI:** Automated collection execution
- **Redis:** Supporting asynchronous operations
- **Node.js:** Runtime environment

## 3. Test Environment

- Environment: Addis Eats â€“ Local
- Base URL: `http://localhost:3000/api/v1`
- API Documentation: `http://localhost:3000/api/docs`
- Iterations: 1

## 4. Test Coverage

The regression tests cover:

- Staff login and customer login
- Restaurant filtering by area
- Handling nonexistent restaurants
- Listing restaurant dishes
- Creating customer orders
- Submitting support messages
- Checking asynchronous support message status

## 5. Running the Tests

Start the API server and ensure Redis is running.

Run the selected regression tests using Postman CLI:

```powershell
postman collection run "C:/Users/Birght/IBT/postman/collections/Addis Eats API â€” Regression Tests" -e "C:/Users/Birght/IBT/postman/environments/Addis Eats â€” Local.environment.yaml" -i "00 Setup/Staff Login" -i "00 Setup/Customer Login" -i "01 Restaurants/Filter Restaurants by Area" -i "01 Restaurants/Get Nonexistent Restaurant" -i "01 Restaurants/List All Dishes" -i "02 Orders/Create Order" -i "05 Async/Submit Support Message" -i "05 Async/Check Support Message Status" --output reports
```

## 6. Test Results

Latest successful execution:

| Metric | Result |
|---|---:|
| Requests executed | 8 |
| Assertions passed | 10 |
| Failed assertions | 0 |
| Iterations | 1 |

All 8 selected requests completed successfully, and all 10 assertions passed.

## 7. Test Reports

Postman CLI generated execution reports in the `reports/` directory:

- Collection run summary
- Collection run execution details

## 8. Conclusion

The selected Addis Eats API endpoints were successfully tested using Postman CLI. All executed requests and assertions passed, confirming that the tested API functionality is working as expected.
## Day 69 — Postman API Regression Testing

The Addis Eats API regression collection is located at:

`postman/collections/Addis Eats API — Regression Tests.postman_collection.json`

### Run the tests

1. Start the API using `npm run start:dev`.
2. In another terminal, run:

`npm run test:api`

The Newman HTML report is generated at:

`day69_test_report/newman-report.html`

Use the example environment files in `postman/` as templates. Never commit real credentials, access tokens, or passwords.

## Day 70 — Running the integrated application
### Setup
npm ci
Copy-Item .env.example .env
Start Redis with:
docker run -d --name addis-eats-redis -p 6379:6379 redis:7-alpine
### Run
npm run seed
npm run start:dev
### Tests
npm run build
npm test
npm run lint
### Documentation
- MODULES.md: module inventory and dependency graph
- AUDIT.md: integration audit
- GAPS.md: known limitations
- API docs: http://localhost:3000/docs
