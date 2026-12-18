
import {
  Controller,
  Param,
  ParseFilePipe,
  ParseIntPipe,
  Post,
  UploadedFile,
  UseInterceptors,
  UnprocessableEntityException,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  FileTypeValidator,
  MaxFileSizeValidator,
} from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator.js';
import type { RestaurantUser } from '../../common/policies/restaurant.policy.js';
import { ImageUploadService } from './image-upload.service.js';

interface AuthenticatedRequest extends Request {
  user: RestaurantUser;
}

const imageValidationPipe = new ParseFilePipe({
  validators: [
    new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 }),
    new FileTypeValidator({ fileType: /^image\/(jpeg|png|webp)$/ }),
  ],
  exceptionFactory: () =>
    new UnprocessableEntityException('Invalid image file'),
});

@Controller()
export class ImageUploadController {
  constructor(
    private readonly imageUploadService: ImageUploadService,
  ) {}

  @Post('restaurants/:id/image')
  @Roles('restaurant', 'staff')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 2 * 1024 * 1024 } }),
  )
  async uploadRestaurantImage(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile(imageValidationPipe) file: { buffer: Buffer },
    @Req() request: AuthenticatedRequest,
  ) {
    return this.imageUploadService.uploadRestaurantImage(
      id,
      file.buffer,
      request.user,
    );
  }

  @Post('dishes/:id/image')
  @Roles('restaurant', 'staff')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 2 * 1024 * 1024 } }),
  )
  async uploadDishImage(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile(imageValidationPipe) file: { buffer: Buffer },
    @Req() request: AuthenticatedRequest,
  ) {
    return this.imageUploadService.uploadDishImage(
      id,
      file.buffer,
      request.user,
    );
  }
}
