import { Injectable } from '@nestjs/common';
import sharp from 'sharp';

@Injectable()
export class ImageProcessingService {
  async processImage(buffer: Buffer): Promise<{
    main: Buffer;
    thumbnail: Buffer;
  }> {
    const main = await sharp(buffer)
      .rotate()
      .resize(1200, 800, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 85 })
      .toBuffer();

    const thumbnail = await sharp(buffer)
      .rotate()
      .resize(320, 240, {
        fit: 'cover',
      })
      .webp({ quality: 75 })
      .toBuffer();

    return { main, thumbnail };
  }
}