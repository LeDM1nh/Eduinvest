import { IsString, IsOptional, IsNumber, IsBoolean, IsEnum, Min, Max } from 'class-validator';

export class CreateStockShareholdersDto {
  @IsOptional()
  @IsNumber()
  @Min(1)
  rank?: number;

  @IsString()
  name: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  shares?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  percentage?: number;

  @IsOptional()
  @IsEnum(['institutional', 'individual'])
  type?: 'institutional' | 'individual';

  @IsBoolean()
  isRedFlag: boolean;

  @IsOptional()
  @IsString()
  redFlagReason?: string;
}
