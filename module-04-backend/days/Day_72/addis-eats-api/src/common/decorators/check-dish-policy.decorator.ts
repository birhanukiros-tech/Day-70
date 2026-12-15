import { SetMetadata } from '@nestjs/common';

export const DISH_POLICY_KEY = 'dish_policy';

export const CheckDishPolicy = () =>
  SetMetadata(DISH_POLICY_KEY, 'update');