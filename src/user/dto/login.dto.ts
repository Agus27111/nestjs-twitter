import { IsNotEmpty, Length } from 'class-validator';

export class LoginDTO {
  @IsNotEmpty()
  @Length(5, 50)
  username: string;

  @IsNotEmpty()
  @Length(8)
  password: string;
}
