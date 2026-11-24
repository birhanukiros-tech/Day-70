import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
    getHello(): string {
        return 'Hello World!';
    }

    delay(): Promise<string> {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve('Completed after 6 seconds');
            }, 6000);
        });
    }
}