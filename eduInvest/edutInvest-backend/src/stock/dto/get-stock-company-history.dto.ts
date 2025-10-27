import { IsOptional, IsInt, Min, Max, IsEnum, IsString } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export enum EventType {
  MILESTONE = 'milestone',
  ACHIEVEMENT = 'achievement',
  EXPANSION = 'expansion',
  CRISIS = 'crisis',
  MERGER = 'merger',
  ACQUISITION = 'acquisition',
  IPO = 'ipo',
  PARTNERSHIP = 'partnership',
  AWARD = 'award',
  SCANDAL = 'scandal',
}

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc',
}

export class GetStockCompanyHistoryDto {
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
  @IsEnum(EventType)
  eventType?: EventType;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1990)
  @Max(2030)
  year?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1990)
  @Max(2030)
  fromYear?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1990)
  @Max(2030)
  toYear?: number;

  @IsOptional()
  @IsString()
  search?: string; // Search by event title or description

  @IsOptional()
  @IsEnum(SortOrder)
  sortOrder?: SortOrder = SortOrder.DESC;

  @IsOptional()
  @Transform(({ value }) => value === 'true')
  includeRedFlags?: boolean = false;
}
