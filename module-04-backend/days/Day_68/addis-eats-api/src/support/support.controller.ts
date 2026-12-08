import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  NotFoundException,
} from '@nestjs/common';

import { SupportService } from './support.service.js';
import { CreateSupportMessageDto } from './dto/create-support-message.dto.js';

import { Public } from '../common/decorators/public.decorator.js';

@Public()
@Controller('support-messages')
export class SupportController {
  constructor(private readonly supportService: SupportService) {}

  @Post()
  create(@Body() dto: CreateSupportMessageDto) {
    return this.supportService.createMessage(dto.message);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    const record = this.supportService.findMessage(id);

    if (!record) {
      throw new NotFoundException('Support message not found');
    }

    return record;
  }
}