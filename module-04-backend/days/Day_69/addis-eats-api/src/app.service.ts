
import { Injectable } from '@nestjs/common';
import { Worker } from 'node:worker_threads';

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

  blockingTask(): string {
    let result = 0;

    for (let i = 0; i < 100_000_000; i++) {
      result += Math.sqrt(i);
    }

    return `Blocking task completed: ${result}`;
  }

  workerTask(): Promise<string> {
    const workerCode = `
      const { parentPort, workerData } = require('node:worker_threads');

      let result = 0;

      for (let i = 0; i < workerData; i++) {
        result += Math.sqrt(i);
      }

      parentPort.postMessage(result);
    `;

    return new Promise((resolve, reject) => {
      const worker = new Worker(workerCode, {
        eval: true,
        workerData: 100_000_000,
      });

      worker.once('message', (result: number) => {
        resolve(`Worker task completed: ${result}`);
      });

      worker.once('error', reject);

      worker.once('exit', (code) => {
        if (code !== 0) {
          reject(new Error(`Worker stopped with exit code ${code}`));
        }
      });
    });
  }
}
