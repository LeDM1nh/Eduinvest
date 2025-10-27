import { PartialType } from '@nestjs/mapped-types';
import { CreateAnalystRatingDto } from './create-analyst-rating.dto';

export class UpdateAnalystRatingDto extends PartialType(CreateAnalystRatingDto) {}
