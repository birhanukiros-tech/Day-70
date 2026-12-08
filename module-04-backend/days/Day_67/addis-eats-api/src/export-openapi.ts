
import { NestFactory } from '@nestjs/core';
import { writeFile } from 'node:fs/promises';

import { AppModule } from './app.module.js';
import { createSwaggerConfig } from './swagger.setup.js';
import { SwaggerModule } from '@nestjs/swagger';

async function exportOpenApi() {
  const app = await NestFactory.create(AppModule, {
    logger: false,
  });

  const document = SwaggerModule.createDocument(
    app,
    createSwaggerConfig(),
  );

  await writeFile(
    'openapi.json',
    JSON.stringify(document, null, 2),
    'utf-8',
  );

  await app.close();

  console.log('OpenAPI document exported to openapi.json');
}

await exportOpenApi();
