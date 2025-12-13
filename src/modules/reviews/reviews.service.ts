import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review, ReviewStatus } from '../../shared/schemas/review.entity';
import { ReviewVote } from '../../shared/schemas/review-vote.entity';
import { Company } from '../../shared/schemas/company.entity';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { User } from '../../shared/schemas/user.entity';

interface RatingResult {
  avg: string | null;
}

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review) private reviewRepo: Repository<Review>,
    @InjectRepository(ReviewVote) private voteRepo: Repository<ReviewVote>,
    @InjectRepository(Company) private companyRepo: Repository<Company>,
  ) {}

  // --- TẠO MỚI ---
  async create(createDto: CreateReviewDto, user: User) {
    const { companyId, ...rest } = createDto;

    const existingReview = await this.reviewRepo.findOne({
      where: { user: { id: user.id }, company: { id: companyId } },
    });

    if (existingReview) {
      throw new BadRequestException('Bạn đã đánh giá công ty này rồi.');
    }

    const newReview = this.reviewRepo.create({
      ...rest,
      user: user,
      company: { id: companyId },
    });

    const savedReview = await this.reviewRepo.save(newReview);
    await this.updateCompanyRating(companyId);

    return savedReview;
  }

  // --- LẤY DANH SÁCH THEO CÔNG TY ---
  async findAllByCompany(companyId: number) {
    return this.reviewRepo.find({
      where: {
        company: { id: companyId },
        status: ReviewStatus.APPROVED,
      },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  // --- 3. SỬA REVIEW (ĐÃ SỬA LỖI ESLint) ---
  async update(id: number, updateDto: UpdateReviewDto, userId: number) {
    const review = await this.reviewRepo.findOne({
      where: { id },
      relations: ['user', 'company'],
    });

    if (!review) throw new NotFoundException('Review not found');

    // Chỉ chính chủ mới được sửa
    if (review.user.id !== userId) {
      throw new ForbiddenException('Bạn không có quyền sửa đánh giá này');
    }

    if (updateDto.companyId) {
      delete updateDto.companyId;
    }

    // Gán dữ liệu mới vào review
    Object.assign(review, updateDto);

    const updatedReview = await this.reviewRepo.save(review);

    // Nếu có sửa điểm rating thì tính toán lại cho công ty
    if (updateDto.rating) {
      await this.updateCompanyRating(review.company.id);
    }

    return updatedReview;
  }

  // --- 4. XÓA REVIEW ---
  async remove(id: number, userId: number) {
    const review = await this.reviewRepo.findOne({
      where: { id },
      relations: ['user', 'company'],
    });

    if (!review) throw new NotFoundException('Review not found');

    // Chỉ chính chủ mới được xóa
    if (review.user.id !== userId) {
      throw new ForbiddenException('Bạn không có quyền xóa đánh giá này');
    }

    const savedCompanyId = review.company.id;

    await this.reviewRepo.remove(review);

    // Tính lại điểm trung bình cho công ty
    await this.updateCompanyRating(savedCompanyId);

    return { message: 'Xóa đánh giá thành công' };
  }

  // --- VOTE HỮU ÍCH ---
  async voteReview(reviewId: number, userId: number, isHelpful: boolean) {
    const review = await this.reviewRepo.findOne({ where: { id: reviewId } });
    if (!review) throw new NotFoundException('Review not found');

    const existingVote = await this.voteRepo.findOne({
      where: { review: { id: reviewId }, user: { id: userId } },
    });

    if (existingVote) {
      throw new BadRequestException('Bạn đã vote cho đánh giá này rồi');
    }

    await this.voteRepo.save({
      review: { id: reviewId },
      user: { id: userId },
      isHelpful,
    });

    if (isHelpful) review.helpfulCount += 1;
    else review.notHelpfulCount += 1;

    return this.reviewRepo.save(review);
  }

  // --- TÍNH ĐIỂM TRUNG BÌNH ---
  private async updateCompanyRating(companyId: number) {
    const result = await this.reviewRepo
      .createQueryBuilder('review')
      .select('AVG(review.rating)', 'avg')
      .where('review.company_id = :id', { id: companyId })
      .andWhere('review.status = :status', { status: 'approved' })
      .getRawOne<RatingResult>();

    const avgRating = result && result.avg ? parseFloat(result.avg) : 0;

    console.log(`Updated rating for company ${companyId}: ${avgRating}`);

    await this.companyRepo.update(companyId, { rating: avgRating });
  }
}
