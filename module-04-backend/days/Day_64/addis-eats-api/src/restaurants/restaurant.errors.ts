
export class RestaurantNotFoundError extends Error {
  constructor(public readonly id: number) {
    super(`Restaurant with ID ${id} was not found.`);
    this.name = 'RestaurantNotFoundError';
  }
}
