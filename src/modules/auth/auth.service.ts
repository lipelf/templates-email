import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { TokensResponse } from './interfaces/tokens-response.interface';

// Simulação de repositório em memória (substitua por TypeORM/Prisma em produção)
export interface User {
  id: string;
  email: string;
  name: string;
  password: string;
  role: string;
  createdAt: Date;
}

const users: Map<string, User> = new Map();

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<TokensResponse> {
    const existing = [...users.values()].find((u) => u.email === dto.email);
    if (existing) {
      throw new ConflictException('Email já cadastrado');
    }

    const hashed = await bcrypt.hash(dto.password, 12);
    const id = crypto.randomUUID();
    const user: User = {
      id,
      email: dto.email,
      name: dto.name,
      password: hashed,
      role: 'user',
      createdAt: new Date(),
    };
    users.set(id, user);

    return this.generateTokens(user);
  }

  async login(dto: LoginDto): Promise<TokensResponse> {
    const user = [...users.values()].find((u) => u.email === dto.email);
    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    return this.generateTokens(user);
  }

  async refreshTokens(userId: string, refreshToken: string): Promise<TokensResponse> {
    const user = users.get(userId);
    if (!user) {
      throw new UnauthorizedException('Usuário não encontrado');
    }
    return this.generateTokens(user);
  }

  async validateUser(payload: JwtPayload): Promise<User> {
    const stored = users.get(payload.sub);
    if (stored) return stored;
    // fallback: reconstrói objeto mínimo a partir do payload (token já verificado)
    return { id: payload.sub, email: payload.email, name: payload.email, role: payload.role, password: '', createdAt: new Date() };
  }

  private generateTokens(user: User): TokensResponse {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('jwt.refreshSecret'),
      expiresIn: this.configService.get<string>('jwt.refreshExpiresIn'),
    });

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    };
  }
}
