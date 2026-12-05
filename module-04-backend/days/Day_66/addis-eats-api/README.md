## Day 66 — WebSockets & Real-Time Order Updates

### Features
- Implemented `OrdersGateway` using NestJS WebSockets and Socket.IO.
- Created the `/orders` WebSocket namespace.
- Added JWT authentication during the WebSocket handshake.
- Disconnects clients with invalid or missing authentication tokens.
- Stores authenticated user information in `client.data`.
- Automatically joins authenticated clients to their personal user room.
- Allows restaurant users to join their restaurant room.
- Implemented `watchOrder` to subscribe to individual order rooms.
- Uses `OrderPolicy` to authorize access before joining an order room.
- Integrated `EventEmitter2` to publish order status change events.
- `OrdersService` emits an `order.status` event after a successful status update.
- `OrdersGateway` broadcasts status updates to clients watching the affected order.
- Created a static Socket.IO test client at `starter/public/live.html`.
- Added a WebSocket manual test matrix at `starter/ws-matrix.md`.
- Kept business logic in `OrdersService`, without importing the gateway into the service.

### WebSocket Flow
1. Client connects to the `/orders` namespace with a JWT access token.
2. `WsAuthService` verifies the token.
3. The gateway authenticates the user and joins the appropriate user room.
4. Client requests to watch an order using `watchOrder`.
5. `OrderPolicy` checks whether the user can access the order.
6. Authorized clients join the corresponding order room.
7. An order status is updated through the REST API.
8. `OrdersService` emits the `order.status` event.
9. `OrdersGateway` broadcasts the event to clients in the order room.
10. Connected clients receive the real-time status update.

### WebSocket Components
- `OrdersGateway` — manages WebSocket connections, authentication, rooms, and broadcasts.
- `WsAuthService` — validates JWT tokens during the handshake.
- `OrderPolicy` — authorizes access to individual orders.
- `OrdersService` — handles order business logic and emits status events.
- `starter/events.ts` — defines the order status event and its type.
- `starter/public/live.html` — browser-based WebSocket test client.
- `starter/ws-matrix.md` — manual WebSocket testing scenarios.

### Testing
- Valid JWT authentication and WebSocket connection tested successfully.
- Authorized customer successfully subscribed to their own order.
- Two browser tabs successfully watched the same order.
- Updated an order through the REST API using Postman.
- Both browser tabs received the `order.status` event immediately.
- Invalid JWT token was rejected and the WebSocket client disconnected.
- Order room authorization was exercised with the customer's own orders.
- Evidence screenshots saved in `evidence/Day_66/`.

### Evidence
- `Day_66-01-websocket-connected.png` — successful WebSocket connection.
- `Day66-02-order-watching.png` — successful order subscription.
- `Day66-03-live-update-tab-1.png` — real-time update in browser tab 1.
- `Day66-04-live-update-tab-2.png` — real-time update in browser tab 2.
- `Day66-05-invalid-token-rejected.png` — invalid JWT rejection.

### Important Notes
- REST API remains the source of truth for order data.
- WebSockets provide real-time notifications when order status changes.
- Order updates are authorized before clients can subscribe to order rooms.
