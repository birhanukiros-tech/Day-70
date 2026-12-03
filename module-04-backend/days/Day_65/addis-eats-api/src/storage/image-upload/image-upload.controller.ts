
import {
  Controller,
  Param,
  ParseFilePipe,
  ParseIntPipe,
  Post,
  UploadedFile,
  UseInterceptors,
  UnprocessableEntityException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  FileTypeValidator,
  MaxFileSizeValidator,
} from '@nestjs/common';

import { Roles } from '../../common/decorators/roles.decorator.js';
import { ImageUploadService } from './image-upload.service.js';

const imageValidationPipe = new ParseFilePipe({
  validators: [
    new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 }),
    new FileTypeValidator({
      fileType: /^image\/(jpeg|png|webp)$/,
    }),
  ],
  exceptionFactory: () =>
    new UnprocessableEntityException('Invalid image file'),
});

@Controller()
export class ImageUploadController {
  constructor(private readonly imageUploadService: ImageUploadService) {}

  @Post('restaurants/:id/image')
  @Roles('restaurant', 'staff')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 2 * 1024 * 1024 },
    }),
  )
  async uploadRestaurantImage(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile(imageValidationPipe) file: { buffer: Buffer },
  ) {
    return this.imageUploadService.uploadRestaurantImage(id, file.buffer);
  }

  @Post('dishes/:id/image')
  @Roles('restaurant', 'staff')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 2 * 1024 * 1024 },
    }),
  )
  async uploadDishImage(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile(imageValidationPipe) file: { buffer: Buffer },
  ) {
    return this.imageUploadService.uploadDishImage(id, file.buffer);
  }
}
