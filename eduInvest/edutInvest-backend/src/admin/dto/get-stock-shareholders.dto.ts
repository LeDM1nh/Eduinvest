import { IsOptional, IsString, IsBoolean, IsEnum } from 'class-validator';

export class GetStockShareholdersDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(['institutional', 'individual'])
  type?: 'institutional' | 'individual';

  @IsOptional()
  @IsBoolean()
  isRedFlag?: boolean;

  @IsOptional()
  @IsString()
  page?: string = '1';

  @IsOptional()
  @IsString()
  limit?: string = '10';
}
