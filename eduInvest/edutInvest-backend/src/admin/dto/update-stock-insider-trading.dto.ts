import { PartialType } from '@nestjs/mapped-types';
import { CreateStockInsiderTradingDto } from './create-stock-insider-trading.dto';

export class UpdateStockInsiderTradingDto extends PartialType(CreateStockInsiderTradingDto) {}
