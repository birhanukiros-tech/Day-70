import { Inject, Injectable } from '@nestjs/common';
import type { Restaurant } from './restaurant.types.js';
import type { RestaurantRepository } from './restaurant.repository.js';
import { RestaurantNotFoundError } from './restaurant.errors.js';
import type { FindRestaurantsQuery } from './find-restaurants-query.dto.js';
import type { Page } from '../orders/page.js';

@Injectable()
export class RestaurantsService {
    constructor(
        @Inject('RESTAURANT_REPOSITORY')
        private readonly repository: RestaurantRepository,
    ) {}

    findAll(query?: FindRestaurantsQuery): Page<Restaurant> {
        const {
            area,
            sort,
            fields,
            limit = 10,
            offset = 0,
        } = query ?? {};

        let restaurants = this.repository.all();

        // Filter by one or multiple areas.
        if (area?.length) {
            restaurants = restaurants.filter((restaurant) =>
                area.includes(restaurant.area),
            );
        }

        // Sort using comma-separated fields.
        if (sort?.length) {
            const availableFields = Object.keys(
                restaurants[0] ?? {},
            );

            restaurants = [...restaurants].sort((a, b) => {
                for (const field of sort) {
                    const descending = field.startsWith('-');
                    const key = descending ? field.slice(1) : field;

                    if (!availableFields.includes(key)) {
                        continue;
                    }

                    const first = (a as Record<string, unknown>)[key];
                    const second = (b as Record<string, unknown>)[key];

                    let difference = 0;

                    if (
                        typeof first === 'number' &&
                        typeof second === 'number'
                    ) {
                        difference = first - second;
                    } else {
                        difference = String(first).localeCompare(
                            String(second),
                        );
                    }

                    if (difference !== 0) {
                        return descending ? -difference : difference;
                    }
                }

                return 0;
            });
        }

        const total = restaurants.length;

        // Apply pagination before selecting response fields.
        const items = restaurants.slice(offset, offset + limit);

        // Return only the requested fields when fields is provided.
        const selectedItems = fields?.length
            ? items.map((restaurant) => {
                  const selected: Record<string, unknown> = {};

                  for (const field of fields) {
                      if (
                          Object.prototype.hasOwnProperty.call(
                              restaurant,
                              field,
                          )
                      ) {
                          selected[field] = (
                              restaurant as Record<string, unknown>
                          )[field];
                      }
                  }

                  return selected as Restaurant;
              })
            : items;

        return {
            items: selectedItems,
            total,
            limit,
            offset,
        };
    }

    findOne(id: number): Restaurant {
        const restaurant = this.repository.byId(id);

        if (!restaurant) {
            throw new RestaurantNotFoundError(id);
        }

        return restaurant;
    }

    create(restaurant: Restaurant): Restaurant {
        return this.repository.create(restaurant);
    }
}