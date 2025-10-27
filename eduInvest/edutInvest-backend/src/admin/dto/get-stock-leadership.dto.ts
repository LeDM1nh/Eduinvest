import { IsOptional, IsString, IsBoolean } from 'class-validator';

export class GetStockLeadershipDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  position?: string;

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
