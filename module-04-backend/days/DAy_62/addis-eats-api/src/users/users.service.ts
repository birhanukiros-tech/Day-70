
import { Injectable, OnModuleInit } from '@nestjs/common';
import * as argon2 from 'argon2';

export const ROLES = [
  'customer',
  'courier',
  'restaurant',
  'staff',
] as const;

export type Role = (typeof ROLES)[number];

export interface User {
  readonly id: number;
  email: string;
  passwordHash: string;
  roles: Role[];
  restaurantId?: number;
  refreshHash: string | null;
}

@Injectable()
export class UsersService implements OnModuleInit {
  private readonly users: User[] = [];
  private nextId = 1;

  async onModuleInit(): Promise<void> {
    const passwordHash = await argon2.hash('Password123!');

    const testUsers: User[] = [
      {
        id: 1,
        email: 'customer@addiseats.com',
        passwordHash,
        roles: ['customer'],
        refreshHash: null,
      },
      {
        id: 2,
        email: 'courier@addiseats.com',
        passwordHash,
        roles: ['courier'],
        refreshHash: null,
      },
      {
        id: 3,
        email: 'restaurant@addiseats.com',
        passwordHash,
        roles: ['restaurant'],
        restaurantId: 1,
        refreshHash: null,
      },
      {
        id: 4,
        email: 'staff@addiseats.com',
        passwordHash,
        roles: ['staff'],
        refreshHash: null,
      },
    ];

    this.users.push(...testUsers);
    this.nextId = 5;
  }

  findByEmail(email: string): User | undefined {
    return this.users.find(
      (user) => user.email === email.toLowerCase(),
    );
  }

  findById(id: number): User | undefined {
    return this.users.find((user) => user.id === id);
  }

  create(data: {
    email: string;
    passwordHash: string;
    roles?: Role[];
    restaurantId?: number;
  }): User {
    const user: User = {
      id: this.nextId++,
      email: data.email.toLowerCase(),
      passwordHash: data.passwordHash,
      roles: data.roles ?? ['customer'],
      restaurantId: data.restaurantId,
      refreshHash: null,
    };

    this.users.push(user);

    return user;
  }

  setRefreshHash(id: number, refreshHash: string | null): void {
    const user = this.findById(id);

    if (user) {
      user.refreshHash = refreshHash;
    }
  }
}
