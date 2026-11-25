
import { Controller, Get } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { AppService } from './app.service.js';

@Controller()
export class AppController {
    constructor(private readonly appService: AppService) {}

    @SkipThrottle()
    @Get()
    getHello(): string {
        return this.appService.getHello();
    }

    @Get('delay')
    delay(): Promise<string> {
        return this.appService.delay();
    }
}
