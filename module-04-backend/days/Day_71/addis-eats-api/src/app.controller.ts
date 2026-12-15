
import { Controller, Get } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { Public } from './common/decorators/public.decorator.js';
import { AppService } from './app.service.js';

@Controller()
export class AppController {
    constructor(private readonly appService: AppService) {}

    @Public()
    @SkipThrottle()
    @Get()
    getHello(): string {
        return this.appService.getHello();
    }

    @Get('delay')
    delay(): Promise<string> {
        return this.appService.delay();
    }
    @Public()
    @Get('cpu/blocking')
blockingTask(): string {
  return this.appService.blockingTask();
}

@Public()
@Get('cpu/worker')
workerTask(): Promise<string> {
  return this.appService.workerTask();
}
}
