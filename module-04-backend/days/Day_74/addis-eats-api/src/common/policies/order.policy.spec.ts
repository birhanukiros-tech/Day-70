import { OrderPolicy, type AuthUser, type OrderResource } from './order.policy.js';

describe('OrderPolicy', () => {
  let policy: OrderPolicy;

  const order: OrderResource = {
    customerId: 1,
    courierId: 2,
    restaurantId: 1,
    status: 'pending',
  };

  const customer: AuthUser = {
    id: 1,
    roles: ['customer'],
  };

  const otherCustomer: AuthUser = {
    id: 3,
    roles: ['customer'],
  };

  const courier: AuthUser = {
    id: 2,
    roles: ['courier'],
  };

  const restaurant: AuthUser = {
    id: 5,
    roles: ['restaurant'],
    restaurantId: 1,
  };

  const otherRestaurant: AuthUser = {
    id: 6,
    roles: ['restaurant'],
    restaurantId: 2,
  };

  const staff: AuthUser = {
    id: 10,
    roles: ['staff'],
  };

  beforeEach(() => {
    policy = new OrderPolicy();
  });

  it('1. allows customer to read their own order', () => {
    expect(policy.can(customer, 'read', order)).toBe(true);
  });

  it('2. denies customer reading another customer order', () => {
    expect(policy.can(otherCustomer, 'read', order)).toBe(false);
  });

  it('3. allows assigned courier to read order', () => {
    expect(policy.can(courier, 'read', order)).toBe(true);
  });

  it('4. allows restaurant to read its own order', () => {
    expect(policy.can(restaurant, 'read', order)).toBe(true);
  });

  it('5. denies restaurant reading another restaurant order', () => {
    expect(policy.can(otherRestaurant, 'read', order)).toBe(false);
  });

  it('6. allows customer to cancel pending own order', () => {
    expect(policy.can(customer, 'cancel', order)).toBe(true);
  });

  it('7. denies customer cancelling non-pending order', () => {
    expect(
      policy.can(customer, 'cancel', {
        ...order,
        status: 'preparing',
      }),
    ).toBe(false);
  });

  it('8. allows assigned courier to update preparing order', () => {
    expect(policy.can(courier, 'updateStatus', {
      ...order,
      status: 'preparing',
    })).toBe(true);
  });

  it('9. denies unassigned courier updating order', () => {
    expect(policy.can({
      id: 7,
      roles: ['courier'],
    }, 'updateStatus', {
      ...order,
      status: 'preparing',
    })).toBe(false);
  });

  it('10. allows staff to perform all order actions', () => {
    expect(policy.can(staff, 'read', order)).toBe(true);
    expect(policy.can(staff, 'cancel', order)).toBe(true);
    expect(policy.can(staff, 'updateStatus', order)).toBe(true);
  });
});