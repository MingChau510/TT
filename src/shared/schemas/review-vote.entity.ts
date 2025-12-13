import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { User } from './user.entity';
import { Review } from './review.entity';

@Entity('review_votes')
@Unique(['user', 'review']) // Một user chỉ vote 1 lần cho 1 review
export class ReviewVote {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'boolean' })
  isHelpful: boolean; // true = Có ích, false = Không

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => Review, { onDelete: 'CASCADE' })
  review: Review;
}
