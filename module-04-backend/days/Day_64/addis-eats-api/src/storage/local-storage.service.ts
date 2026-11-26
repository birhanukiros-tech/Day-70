import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { mkdir, unlink,  writeFile } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';

import type { StorageService } from './storage.interface.js';

@Injectable()
export class LocalStorageService implements StorageService {
  private readonly root: string;

  constructor(private readonly config: ConfigService) {
    this.root = resolve(this.config.getOrThrow<string>('UPLOAD_DIR'));
  }

  async put(key: string, body: Buffer, _contentType: string): Promise<void> {
    const full = resolve(this.root, key);
    const rel = relative(this.root, full);

    if (rel.startsWith('..') || rel === '') {
      throw new Error('Invalid storage path');
    }

    await mkdir(dirname(full), { recursive: true });
    await writeFile(full, body);
  }

  async delete(key: string): Promise<void> {
  const full = resolve(this.root, key);
  const rel = relative(this.root, full);

  if (rel.startsWith('..') || rel === '') {
    throw new Error('Invalid storage path');
  }

  await unlink(full);
}

  urlFor(key: string): string {
    return `/static/${key}`;
  }
}