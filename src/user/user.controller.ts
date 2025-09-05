import {
  Controller,
  Post,
  Body,
  ConflictException,
  UnauthorizedException,
  Req,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { UserService } from './user.service';
import { RegistrationDTO } from './dto/register.dto';
import { SkipAuth } from '../core/decorators/skip_auth';
import { LoginDTO } from './dto/login.dto';
import { AuthService } from '../auth/auth.service';
import { FollowUserDTO } from './dto/follow.dto';
import { AuthenticatedRequest } from '../core/request/authenticated_request';

@Controller('users')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly authService: AuthService,
  ) {}

  @Post('/register')
  @SkipAuth()
  async create(@Body() regDTO: RegistrationDTO) {
    try {
      return await this.userService.create(regDTO);
    } catch (error: unknown) {
      if (error instanceof QueryFailedError) {
        const driverError = error.driverError as { code?: string };
        if (driverError.code === '23505') {
          throw new ConflictException('Username already taken');
        }
      }
      throw error;
    }
  }

  @Post('/login')
  @SkipAuth()
  async login(@Body() logDTO: LoginDTO) {
    const res = await this.userService.findByUsernamePassword(
      logDTO.username,
      logDTO.password,
    );
    if (res == null) {
      throw new UnauthorizedException('Invalid username or password');
    }
    return {
      token: res,
      username: logDTO.username,
    };
  }

  @Post('/follow')
  async follow(
    @Body() newFollowDTO: FollowUserDTO,
    @Req() req: AuthenticatedRequest,
  ) {
    const followerId = req.user.id;
    const followingId = newFollowDTO.userId;

    if (followerId == followingId) {
      throw new HttpException(
        "can't follow/unfollow yourself",
        HttpStatus.CONFLICT,
      );
    }

    try {
      return await this.userService.follow(followerId, followingId);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        const { code } = error.driverError;
        switch (code) {
          case '23503':
            throw new HttpException('user id not found', HttpStatus.CONFLICT);
          case '23505':
            throw new HttpException('already follow', HttpStatus.CONFLICT);
          default:
            console.error(error);
        }
      }

      throw error;
    }
  }
}
