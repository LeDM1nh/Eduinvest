import { PartialType } from '@nestjs/mapped-types';
import { CreateStockLeadershipDto } from './create-stock-leadership.dto';

export class UpdateStockLeadershipDto extends PartialType(CreateStockLeadershipDto) {}
