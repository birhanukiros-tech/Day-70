
# Day66 WebSocket Test Matrix

| # | Test scenario | Expected result |
|---|---|---|
| 1 | Connect with a valid customer access token | Socket connects successfully |
| 2 | Connect without an access token | Socket disconnects |
| 3 | Connect with an invalid or expired token | Socket disconnects |
| 4 | Customer watches their own order | Customer joins the order room |
| 5 | Customer tries to watch another customer's order | Request is rejected |
| 6 | Restaurant account watches an order belonging to its restaurant | Access is allowed |
| 7 | Order status changes while another client watches | Client receives `order.status` immediately |
| 8 | Client reconnects after losing connection | Client reconnects, rejoins the order room, and fetches the latest order through REST |

## Manual testing

1. Start the API.
2. Open `starter/public/live.html` in two browser tabs.
3. Connect both tabs using valid access tokens.
4. Watch the same order from both tabs.
5. Update the order status through the REST API.
6. Confirm both tabs receive the status event.
7. Test unauthorized access using different customer accounts.
8. Disconnect and reconnect a client, then fetch the latest order through REST.

## Important

- REST remains the source of truth.
- WebSocket events provide real-time notifications.
- Room membership does not replace authorization.
- `OrdersService` must not import or depend on `OrdersGateway`.
