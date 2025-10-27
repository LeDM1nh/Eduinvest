import { IsString, IsOptional, IsDateString, MinLength, IsPhoneNumber, IsEnum } from 'class-validator';
import { UserStatus } from '../../user/entities/user.entity';

export class UpdateStudentDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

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
  @IsEnum(UserStatus)
  status?: UserStatus;
}
