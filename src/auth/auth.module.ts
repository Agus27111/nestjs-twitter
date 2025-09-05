import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from './auth.guard';

@Module({
  providers: [AuthService, { provide: 'APP_GUARD', useClass: AuthGuard }],
  exports: [AuthService],
})
export class AuthModule {}
