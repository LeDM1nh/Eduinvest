import { IsString, IsOptional, IsNumber, IsBoolean, Min } from 'class-validator';

export class CreateStockLeadershipDto {
  @IsString()
  position: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  experienceYears?: number;

  @IsBoolean()
  isRedFlag: boolean;

  @IsOptional()
  @IsString()
  redFlagReason?: string;
}
