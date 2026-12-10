
import { registerDecorator, type ValidationOptions } from 'class-validator';

export function IsTeleBirrNumber(
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isTeleBirrNumber',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown): boolean {
          return (
            typeof value === 'string' &&
            /^(09\d{8}|\+2519\d{8})$/.test(value)
          );
        },
        defaultMessage(): string {
          return 'Phone number must use 09xxxxxxxx or +2519xxxxxxxx format.';
        },
      },
    });
  };
}

export function IsSantimAmount(
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isSantimAmount',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown): boolean {
          return (
            typeof value === 'number' &&
            Number.isInteger(value) &&
            value >= 1 &&
            value <= 100_000_000
          );
        },
        defaultMessage(): string {
          return 'Amount must be a positive whole number of santim, not exceeding 100000000.';
        },
      },
    });
  };
}
