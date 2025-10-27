import { PartialType } from '@nestjs/mapped-types';
import { CreateStockShareholdersDto } from './create-stock-shareholders.dto';

export class UpdateStockShareholdersDto extends PartialType(CreateStockShareholdersDto) {}
