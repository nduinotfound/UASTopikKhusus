import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { AuthRepository } from '../repositories/auth.repository';
import { RedisService } from './redis.service';
import { RabbitMQService } from './rabbitmq.service';
import {
  RegisterDto,
  LoginDto,
  RefreshTokenDto,
  VerifyOtpDto,
  ChangePasswordDto,
  AuthResponseDto,
} from '../dto/auth.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly authRepository: AuthRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly redisService: RedisService,
    private readonly rabbitMQService: RabbitMQService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    const existing = await this.authRepository.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.authRepository.createUser({
      email: dto.email,
      passwordHash,
      role: dto.role || 'learner',
    });

    // Generate OTP for email verification
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    await this.redisService.setOtp(user.email, otp, 600); // 10 min TTL

    // Publish user.registered event
    await this.rabbitMQService.publish('user.registered', {
      userId: user.id,
      email: user.email,
      firstName: dto.firstName,
      lastName: dto.lastName,
      role: user.role,
      otp,
      timestamp: new Date(),
    });

    this.logger.log(`User registered: ${user.email}`);

    return this.generateTokens(user.id, user.email, user.role);
  }

  async login(dto: LoginDto, userAgent?: string, ipAddress?: string): Promise<AuthResponseDto> {
    // Check rate limiting (max 5 attempts per 5 minutes)
    const allowed = await this.redisService.checkRateLimit(
      `login:${dto.email}`,
      5,
      300,
    );
    if (!allowed) {
      throw new BadRequestException('Too many login attempts. Please try again later.');
    }

    // Check login cache first
    const cachedUser = await this.redisService.getCachedLogin(dto.email) as any;
    let user;

    if (cachedUser) {
      user = cachedUser;
    } else {
      user = await this.authRepository.findByEmail(dto.email);
      if (user) {
        await this.redisService.cacheLogin(dto.email, {
          id: user.id,
          email: user.email,
          role: user.role,
          passwordHash: user.passwordHash,
          isActive: user.isActive,
        });
      }
    }

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.authRepository.updateLastLogin(user.id);

    // Store session in Redis
    await this.redisService.setSession(user.id, {
      userId: user.id,
      email: user.email,
      role: user.role,
      loginAt: new Date(),
      userAgent,
      ipAddress,
    });

    this.logger.log(`User logged in: ${user.email}`);

    return this.generateTokens(user.id, user.email, user.role, userAgent, ipAddress);
  }

  async refreshToken(dto: RefreshTokenDto): Promise<AuthResponseDto> {
    const storedToken = await this.authRepository.findRefreshToken(dto.refreshToken);
    if (!storedToken || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Revoke old refresh token (rotation)
    await this.authRepository.revokeRefreshToken(dto.refreshToken);

    const user = storedToken.user;
    return this.generateTokens(user.id, user.email, user.role);
  }

  async verifyOtp(dto: VerifyOtpDto): Promise<{ message: string }> {
    const storedOtp = await this.redisService.getOtp(dto.email);
    if (!storedOtp || storedOtp !== dto.otp) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    const user = await this.authRepository.findByEmail(dto.email);
    if (user) {
      await this.authRepository.verifyEmail(user.id);
      await this.redisService.deleteOtp(dto.email);
      await this.redisService.invalidateLoginCache(dto.email);
    }

    return { message: 'Email verified successfully' };
  }

  async changePassword(userId: string, dto: ChangePasswordDto): Promise<{ message: string }> {
    const user = await this.authRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const isValid = await bcrypt.compare(dto.currentPassword, user.passwordHash);
    if (!isValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    const newHash = await bcrypt.hash(dto.newPassword, 12);
    await this.authRepository.updatePassword(userId, newHash);
    await this.authRepository.revokeAllUserTokens(userId);
    await this.redisService.invalidateLoginCache(user.email);
    await this.redisService.deleteSession(userId);

    return { message: 'Password changed successfully. Please login again.' };
  }

  async logout(userId: string): Promise<{ message: string }> {
    await this.authRepository.revokeAllUserTokens(userId);
    await this.redisService.deleteSession(userId);
    return { message: 'Logged out successfully' };
  }

  async validateUser(userId: string): Promise<any> {
    // Check session cache
    const session = await this.redisService.getSession(userId);
    if (session) return session;

    const user = await this.authRepository.findById(userId);
    if (!user || !user.isActive) return null;

    return {
      userId: user.id,
      email: user.email,
      role: user.role,
    };
  }

  private async generateTokens(
    userId: string,
    email: string,
    role: string,
    userAgent?: string,
    ipAddress?: string,
  ): Promise<AuthResponseDto> {
    const payload = { sub: userId, email, role };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = uuidv4();

    const refreshExpMs = 7 * 24 * 60 * 60 * 1000; // 7 days
    await this.authRepository.saveRefreshToken({
      token: refreshToken,
      userId,
      expiresAt: new Date(Date.now() + refreshExpMs),
      userAgent,
      ipAddress,
    });

    return {
      accessToken,
      refreshToken,
      user: { id: userId, email, role },
    };
  }
}
