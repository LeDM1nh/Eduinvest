import { IsEmail, IsString, IsOptional, IsDateString, MinLength, IsPhoneNumber } from 'class-validator';
import { UserStatus } from '../../user/entities/user.entity';

export class CreateStudentDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(2)
  name: string;

  @IsOptional()
  @IsString()
  @IsPhoneNumber('VN')
  phone?: string;

  @IsOptional()
  @IsDateString()
  birthday?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  status?: UserStatus = UserStatus.ACTIVE;
}
