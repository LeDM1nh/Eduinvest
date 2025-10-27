import { IsString, IsOptional, IsNumber, IsBoolean, IsEnum, Min, Max } from 'class-validator';

export class CreateStockCompanyHistoryDto {
  @IsNumber()
  @Min(1900)
  @Max(2030)
  year: number;

  @IsString()
  eventTitle: string;

  @IsOptional()
  @IsString()
  eventDescription?: string;

  @IsEnum(['milestone', 'achievement', 'expansion', 'crisis', 'merger', 'acquisition', 'ipo', 'partnership', 'award', 'scandal'])
  eventType: 'milestone' | 'achievement' | 'expansion' | 'crisis' | 'merger' | 'acquisition' | 'ipo' | 'partnership' | 'award' | 'scandal';

  @IsBoolean()
  isRedFlag: boolean;

  @IsOptional()
  @IsString()
  redFlagReason?: string;
}
