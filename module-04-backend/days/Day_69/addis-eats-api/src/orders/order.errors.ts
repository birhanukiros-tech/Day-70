
import { NotFoundException } from '@nestjs/common';

export class OrderNotFoundError extends NotFoundException {
  constructor(public readonly id: string) {
    super(`Order with ID ${id} was not found.`);
    this.name = 'OrderNotFoundError';
  }
}

export class PaymentDeclinedError extends Error {
  constructor(
    public readonly phone: string,
    public readonly reason: string,
  ) {
    super(`Payment declined for ${phone}: ${reason}`);
    this.name = 'PaymentDeclinedError';
  }
}

export class InvalidTransitionError extends Error {
  constructor(
    public readonly currentStatus: string,
    public readonly requestedStatus: string,
  ) {
    super(
      `Cannot change order status from ${currentStatus} to ${requestedStatus}.`,
    );
    this.name = 'InvalidTransitionError';
  }
}
