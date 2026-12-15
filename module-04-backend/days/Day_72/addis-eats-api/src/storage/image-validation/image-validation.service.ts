
import {
  UnprocessableEntityException,
  Injectable,
} from '@nestjs/common';
import { fileTypeFromBuffer } from 'file-type';

@Injectable()
export class ImageValidationService {
  private readonly maxFileSize = 2 * 1024 * 1024;
  private readonly allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

  async validateImage(buffer: Buffer): Promise<{
    mimeType: string;
    extension: string;
  }> {
    if (!buffer || buffer.length === 0) {
      throw new UnprocessableEntityException('Image file is empty');
    }

    if (buffer.length > this.maxFileSize) {
      throw new UnprocessableEntityException('Image must not exceed 2 MB');
    }

    const fileType = await fileTypeFromBuffer(buffer);

    if (!fileType || !this.allowedTypes.includes(fileType.mime)) {
      throw new UnprocessableEntityException(
        'Only JPEG, PNG, and WebP images are allowed',
      );
    }

    return {
      mimeType: fileType.mime,
      extension: fileType.ext,
    };
  }
}
