import { PartialType } from '@nestjs/mapped-types';
import { CreateStockFinancialsDto } from './create-stock-financials.dto';

export class UpdateStockFinancialsDto extends PartialType(CreateStockFinancialsDto) {}
