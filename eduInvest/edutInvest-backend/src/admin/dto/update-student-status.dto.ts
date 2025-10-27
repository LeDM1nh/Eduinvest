import { IsEnum } from 'class-validator';
import { UserStatus } from '../../user/entities/user.entity';

export class UpdateStudentStatusDto {
  @IsEnum(UserStatus)
  status: UserStatus;
}
