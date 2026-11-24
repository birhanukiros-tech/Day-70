
import { Injectable } from '@nestjs/common';

export interface User {
  id: number;
  email: string;
  passwordHash: string;
  roles: string[];
  refreshHash: string | null;
}

@Injectable()
export class UsersService {
  private readonly users: User[] = [];
  private nextId = 1;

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
  }): User {
    const user: User = {
      id: this.nextId++,
      email: data.email.toLowerCase(),
      passwordHash: data.passwordHash,
      roles: ['customer'],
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
