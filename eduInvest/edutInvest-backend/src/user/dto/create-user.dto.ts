import { IsEmail, IsString, IsEnum, IsOptional, MinLength, IsPhoneNumber, IsDateString } from 'class-validator';
import { UserRole } from '../entities/user.entity';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(2)
  name: string;

  @IsString()
  @IsPhoneNumber('VN')
  phone: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsOptional()
  @IsDateString()
  birthday?: string;
}
