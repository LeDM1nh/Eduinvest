import { PartialType } from '@nestjs/mapped-types';
import { CreateStockNewsDto } from './create-stock-news.dto';

export class UpdateStockNewsDto extends PartialType(CreateStockNewsDto) {}
