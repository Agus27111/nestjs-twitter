import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { RegistrationDTO } from './dto/register.dto';
import { AuthService } from '../auth/auth.service';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private authService: AuthService,
  ) {}

  async create(reqDTO: RegistrationDTO) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(reqDTO.password, salt);

    const newUser = this.userRepository.create({
      username: reqDTO.username,
      email: reqDTO.email,
      password: hashedPassword,
    });

    const result = await this.userRepository.save(newUser);

    return {
      username: result.username,
      email: result.email,
    };
  }

  async findByUsernamePassword(username: string, password: string) {
    const user = await this.userRepository.findOneBy({ username: username });
    if (!user) {
      throw new NotFoundException(`Invalid username or password`);
    }
    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException(`Invalid username or password`);
    }
    return this.authService.generateToken(user.id, user.username);
  }
  async follow(followerId: number, followingId: number) {
    return await this.userRepository.query("INSERT INTO twitter.relations(follower_id,following_id)VALUES($1,$2)", [followerId, followingId])
  }

}
