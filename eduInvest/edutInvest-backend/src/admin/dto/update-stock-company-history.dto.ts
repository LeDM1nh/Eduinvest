import { PartialType } from '@nestjs/mapped-types';
import { CreateStockCompanyHistoryDto } from './create-stock-company-history.dto';

export class UpdateStockCompanyHistoryDto extends PartialType(CreateStockCompanyHistoryDto) {}
