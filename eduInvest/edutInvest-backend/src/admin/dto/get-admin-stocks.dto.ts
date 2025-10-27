import { IsOptional, IsString, IsEnum, IsNumber, Min, Max, IsBoolean } from 'class-validator';
import { Transform } from 'class-transformer';

export enum AdminSortField {
  SYMBOL = 'symbol',
  NAME = 'name',
  CURRENT_PRICE = 'currentPrice',
  CHANGE_PERCENT = 'changePercent',
  VOLUME = 'volume',
  MARKET_CAP = 'marketCap',
  SECTOR = 'sector',
  EXCHANGE = 'exchange',
  CREATED_AT = 'createdAt',
}

export enum AdminSortOrder {
  ASC = 'asc',
  DESC = 'desc',
}

export class GetAdminStocksDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  sector?: string;

  @IsOptional()
  @IsString()
  exchange?: string;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  isActive?: boolean;

  @IsOptional()
  @IsEnum(AdminSortField)
  sort?: AdminSortField = AdminSortField.CREATED_AT;

  @IsOptional()
  @IsEnum(AdminSortOrder)
  order?: AdminSortOrder = AdminSortOrder.DESC;
}
