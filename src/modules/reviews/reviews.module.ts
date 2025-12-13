import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReviewsService } from './reviews.service';
import { ReviewsController } from './reviews.controller';

// Import đầy đủ 3 Entities
import { Review } from '../../shared/schemas/review.entity';
import { ReviewVote } from '../../shared/schemas/review-vote.entity';
import { Company } from '../../shared/schemas/company.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Review, ReviewVote, Company])],
  controllers: [ReviewsController],
  providers: [ReviewsService],
})
export class ReviewsModule {}
