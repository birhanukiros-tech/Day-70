
# Addis Eats API — Day 73 Security Review

## 1. Authorization Improvements

| # | Endpoint / Feature | Authorization Rule | Status |
|---|---|---|---|
| 1 | POST /restaurants | Staff only | IMPLEMENTED |
| 2 | GET /restaurants | Public access | IMPLEMENTED |
| 3 | GET /restaurants/:id | Public access | IMPLEMENTED |
| 4 | POST /dishes | Restaurant owner or staff; ownership verified | IMPLEMENTED |
| 5 | PATCH /dishes/:id | Restaurant owner or staff; ownership verified | IMPLEMENTED |
| 6 | GET /support-messages/:id | Staff only | IMPLEMENTED |
| 7 | POST /support-messages | Public submission | IMPLEMENTED |
| 8 | POST /restaurants/:id/image | Restaurant owner or staff; ownership verified | IMPLEMENTED |
| 9 | POST /dishes/:id/image | Restaurant owner or staff; ownership verified | IMPLEMENTED |
| 10 | GET /restaurants/:id/orders | Order policy and role restrictions | IMPLEMENTED |

## 2. Authorization Policies

### Order Policy
- Staff can access and manage orders.
- Customers can read their own orders.
- Customers can cancel their own pending orders.
- Assigned couriers can access their assigned orders.
- Couriers can update order status only when the order is in an allowed state.
- Restaurant owners can access orders belonging to their restaurant.
- Unauthorized users cannot access or modify another user's orders.

### Restaurant Policy
- Restaurant owners can manage their own restaurant.
- Staff can manage restaurants across the system.
- Restaurant ownership is checked before protected operations.

### Dish Policy
- Restaurant owners can manage dishes belonging to their restaurant.
- Staff can manage dishes across restaurants.
- Cross-restaurant dish updates are rejected.
- Dish ownership is checked before image uploads and updates.

### Image Upload Policy
- Restaurant image uploads require restaurant ownership or staff access.
- Dish image uploads require ownership of the dish's restaurant or staff access.
- Image validation enforces a 2 MB limit and JPEG, PNG, or WebP formats.

### Support Message Policy
- Support message submission remains public.
- Support message retrieval is restricted to staff.
- Sender ownership and user association remain future work.

## 3. Automated Test Results

### Authorization Matrix
- 28 routes tested against 4 user roles.
- Total authorization checks: 112.
- Result: 112 passed.
- No authorization matrix failures.

### End-to-End Tests
- Test files: 3 passed.
- Tests: 119 passed.
- Result: PASS.

### Gateway Test
- Dish update room-isolation test: 1 passed.
- Verified that dish updates are broadcast only to the matching restaurant room.

### Build
- `npm run build`: previously verified PASS.

## 4. Order Status Events

- `OrdersService` emits the order status event after a successful status update.
- The event is emitted through EventEmitter2.
- `OrdersGateway` consumes the event and broadcasts updates to the appropriate connected clients.
- The queue/email listener handles notification processing.
- Business logic remains in the service rather than being duplicated in the Gateway.

## 5. Security Regression Testing

The security regression collection was prepared and tested.

### Previous Newman Regression
- Requests: 60
- Assertions passed: 51
- Failures: 0
- Result: PASS (previous run)

### Day 73 Policy Authorization Collection
- 10 authorization requests prepared.
- Individual requests were tested.
- Customer, courier, restaurant, and staff access scenarios were exercised.
- Staff access to Order 2: 200 OK.
- Expected authorization denials returned 404 in individual tests.

The complete 10-request Collection Runner execution did not pass. Some requests returned 429, one customer cancellation test returned 404 because its order had already been cancelled, and the courier status request returned 401.

Therefore, the complete collection remains pending final verification.

The 10 Day 63 attack checks and 3 additional Day 73 attack checks also remain pending a clean verified run.

## 6. Remaining Security Findings

| ID | Finding | Priority | Status |
|---|---|---|---|
| SEC-01 | Support messages are not associated with their sender | High | OPEN |
| SEC-02 | Shared rate-limit storage for multiple production instances | Medium | OPEN |
| SEC-03 | Orphaned resource cleanup and volume verification | Medium | OPEN |
| SEC-04 | Final verification of all 13 security attack checks | High | PENDING |
| SEC-05 | Final clean regression collection run | High | PENDING |

## 7. Security Conclusion

Day 73 strengthens authorization and resource ownership protection across the Addis Eats API.

Implemented improvements include:
- Role-based authorization.
- Order, restaurant, and dish ownership policies.
- Protected image uploads.
- Staff-only support message retrieval.
- Order status event broadcasting and queue notification processing.
- Restaurant-specific Gateway room isolation.

Automated authorization tests, Gateway tests, and previous regression runs provide evidence of the implemented security controls.

The complete Day 73 security verification is not yet finalized. Remaining work includes the 13 security attack checks, a clean 10-call authorization collection run, support-message sender ownership, and production-ready shared rate-limit storage.

Outstanding findings remain documented as open or pending.

## Day 74 Security Review

- Authentication is required for protected endpoints.
- API key and role-based authorization are used where configured.
- Request IDs support tracing across HTTP requests and notification processing.
- Input validation and exception handling are enabled.
- Sensitive information such as passwords, tokens, email addresses, and phone numbers must not be exposed in application logs.
- Invalid requests should return appropriate error responses.
- Authorization and resource ownership limitations are documented in GAPS.md.

Security behavior must be verified through automated tests and the API demonstration.