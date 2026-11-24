
import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function createSwaggerConfig() {
  return new DocumentBuilder()
    .setTitle('Addis Eats API')
    .setDescription(
      'REST API for Addis Eats, a food delivery platform serving Addis Ababa. ' +
      'The API supports restaurants, dishes, customer orders, and restaurant menus.',
    )
    .setVersion('1.0')
    .addTag('Restaurants', 'Restaurant management endpoints')
    .addTag('Dishes', 'Dish management endpoints')
    .addTag('Customer Orders', 'Customer order management endpoints')
    .addTag('Restaurant Dishes', 'Dishes belonging to restaurants')
    .addApiKey(
      {
        type: 'apiKey',
        in: 'header',
        name: 'x-api-key',
        description: 'Enter your Addis Eats API key',
      },
      'api-key',
    )
    .build();
}

export function setupSwagger(app: INestApplication): void {
  const document = SwaggerModule.createDocument(app, createSwaggerConfig());

  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });
}
