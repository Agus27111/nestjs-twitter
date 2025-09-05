import { IsEmail, IsNotEmpty, Length } from 'class-validator';

export class RegistrationDTO {
  @IsNotEmpty()
  @Length(5, 20)
  username: string;

  @IsEmail()
  email: string;

  @IsNotEmpty()
  @Length(8)
  password: string;
}
