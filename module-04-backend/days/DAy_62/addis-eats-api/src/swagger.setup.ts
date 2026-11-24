
import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function createSwaggerConfig() {
  return new DocumentBuilder()
    .setTitle('Addis Eats API')
    .setDescription(
      'REST API for Addis Eats, a food delivery platform serving Addis Ababa.',
    )
    .setVersion('1.0')
    .addTag('Restaurants')
    .addTag('Dishes')
    .addTag('Customer Orders')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
    })
    .build();
}

export function setupSwagger(app: INestApplication): void {
 
  const document = SwaggerModule.createDocument(
    app,
    createSwaggerConfig(),
  );

  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });
}
