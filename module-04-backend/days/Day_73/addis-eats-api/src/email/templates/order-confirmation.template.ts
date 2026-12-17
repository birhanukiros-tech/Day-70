import type { Order } from '../../orders/order.types.js';
import { formatEtb } from '../format-etb.js';

export interface OrderConfirmationData {
  order: Order;
  restaurantName: string;
}

export function orderConfirmationHtml(
  data: OrderConfirmationData,
): string {
  const { order, restaurantName } = data;
  const total = formatEtb(order.totalPriceSantim);
  const appLink = `https://addiseats.com/orders/${encodeURIComponent(order.id)}`;

  const escapeHtml = (value: string): string =>
    value
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');

  const dishes = order.dishes.length
    ? order.dishes
        .map(
          (dish) =>
            `<li>${escapeHtml(dish.name)} — ${formatEtb(dish.priceSantim)}</li>`,
        )
        .join('')
    : '<li>Your order items are being prepared.</li>';

  return `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>Order Confirmation</title>
      </head>
      <body>
        <h1>Thank you for your order, ${escapeHtml(order.customerName)}!</h1>
        <p>Your order has been received successfully.</p>

        <h2>Order details</h2>
        <p><strong>Order:</strong> #${escapeHtml(order.id)}</p>
        <p><strong>Restaurant:</strong> ${escapeHtml(restaurantName)}</p>
        <p><strong>Delivery area:</strong> ${escapeHtml(order.area)}</p>
        <p><strong>Status:</strong> ${escapeHtml(order.status)}</p>

        <h3>Items</h3>
        <ul>${dishes}</ul>

        <p><strong>Total:</strong> ${total}</p>

        <p>
          <a href="${escapeHtml(appLink)}">View your order</a>
        </p>

        <p>Thank you for choosing Addis Eats!</p>
      </body>
    </html>
  `;
}

export function orderConfirmationText(
  data: OrderConfirmationData,
): string {
  const { order, restaurantName } = data;
  const total = formatEtb(order.totalPriceSantim);
  const appLink = `https://addiseats.com/orders/${encodeURIComponent(order.id)}`;

  const dishes = order.dishes.length
    ? order.dishes
        .map(
          (dish) =>
            `- ${dish.name}: ${formatEtb(dish.priceSantim)}`,
        )
        .join('\n')
    : '- Your order items are being prepared.';

  return `
Thank you for your order, ${order.customerName}!

Your order has been received successfully.

Order: #${order.id}
Restaurant: ${restaurantName}
Delivery area: ${order.area}
Status: ${order.status}

Items:
${dishes}

Total: ${total}

View your order: ${appLink}

Thank you for choosing Addis Eats!
`.trim();
}