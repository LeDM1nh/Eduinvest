import { IsOptional, IsInt, Min, Max, IsEnum, IsString } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export enum ShareholderType {
  INSTITUTIONAL = 'institutional',
  INDIVIDUAL = 'individual',
}

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc',
}

export class GetStockShareholdersDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number = 20;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset?: number = 0;

  @IsOptional()
  @IsEnum(ShareholderType)
  type?: ShareholderType;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(20)
  minRank?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(20)
  maxRank?: number;

  @IsOptional()
  @IsString()
  search?: string; // Search by shareholder name

  @IsOptional()
  @IsEnum(SortOrder)
  sortOrder?: SortOrder = SortOrder.ASC;

  @IsOptional()
  @Transform(({ value }) => value === 'true')
  includeRedFlags?: boolean = false;
}
