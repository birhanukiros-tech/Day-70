
import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';
import { AREAS } from '../../orders/order.types.js';
import type { Area } from '../../orders/order.types.js';

@Injectable()
export class ParseAreaPipe implements PipeTransform {
  transform(
    value: string | undefined,
    metadata: ArgumentMetadata,
  ): Area[] | undefined {
    if (value === undefined || value.trim() === '') {
      return undefined;
    }

    const values = value.split(',').map((item) => item.trim());

    const normalizedAreas = values.map((item) =>
      AREAS.find((area) => area.toLowerCase() === item.toLowerCase()),
    );

    if (normalizedAreas.some((area) => area === undefined)) {
      throw new BadRequestException(
        `${metadata.data ?? 'area'} must contain only: ${AREAS.join(', ')}`,
      );
    }

    return normalizedAreas as Area[];
  }
}
