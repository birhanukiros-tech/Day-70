
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';

import { UsersService, User } from '../users/users.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    if (this.users.findByEmail(dto.email)) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await argon2.hash(dto.password);

    const user = this.users.create({
      email: dto.email,
      passwordHash,
    });

    return this.toUserDto(user);
  }

  async login(dto: LoginDto) {
    const user = this.users.findByEmail(dto.email);

    if (
      !user ||
      !(await argon2.verify(user.passwordHash, dto.password))
    ) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.issueTokens(user);
  }

  async refreshWithToken(token: string) {
    try {
      const payload = await this.jwt.verifyAsync<{ sub: number }>(
        token,
        {
          secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
          algorithms: ['HS256'],
        },
      );

      return this.refresh(payload.sub, token);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private async refresh(userId: number, presented: string) {
    const user = this.users.findById(userId);

    if (
      !user?.refreshHash ||
      !(await argon2.verify(user.refreshHash, presented))
    ) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    return this.issueTokens(user);
  }

  async logout(userId: number): Promise<void> {
    this.users.setRefreshHash(userId, null);
  }

  private async issueTokens(user: User) {
    const payload = {
      sub: user.id,
      email: user.email,
      roles: user.roles,
      restaurantId: user.restaurantId,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(payload, {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: '15m',
      }),
      this.jwt.signAsync(
        { sub: user.id },
        {
          secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
          expiresIn: '7d',
        },
      ),
    ]);

    const refreshHash = await argon2.hash(refreshToken);
    this.users.setRefreshHash(user.id, refreshHash);

    return { accessToken, refreshToken };
  }

  private toUserDto(user: User) {
    return {
      id: user.id,
      email: user.email,
      roles: user.roles,
      restaurantId: user.restaurantId,
    };
  }
}
