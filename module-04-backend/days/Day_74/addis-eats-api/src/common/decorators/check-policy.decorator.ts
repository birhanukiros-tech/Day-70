
import { SetMetadata } from '@nestjs/common';
import { OrderAction } from '../policies/order.policy.js';

export const POLICY_KEY = 'order_policy';

export const CheckPolicy = (action: OrderAction) =>
  SetMetadata(POLICY_KEY, action);
