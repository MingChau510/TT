// src/modules/reviews/reviews.controller.ts

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Request,
  ParseIntPipe,
  Patch,
  Delete,
} from '@nestjs/common';
import { Request as ExpressRequest } from 'express';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { Public } from '../auth/decorators/public.decorator';

// Định nghĩa Interface UserPayload
interface UserPayload {
  userId: number;
  id?: number;
  email: string;
  role: string;
}

// Mở rộng Request
interface RequestWithUser extends ExpressRequest {
  user: UserPayload;
}

@ApiTags('Reviews (Company Reviews)')
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  // --- 1. VIẾT REVIEW (CREATE) ---
  @ApiBearerAuth()
  @Roles(Role.Candidate)
  @Post()
  @ApiOperation({ summary: 'Viết đánh giá công ty' })
  create(@Body() createDto: CreateReviewDto, @Request() req: RequestWithUser) {
    // Ép kiểu as any để truyền vào Service (vì service nhận User Entity)
    return this.reviewsService.create(createDto, req.user as any);
  }

  // --- 2. XEM LIST REVIEW (READ) ---
  @Public()
  @Get('company/:companyId')
  @ApiOperation({ summary: 'Lấy danh sách review theo Company ID' })
  findAllByCompany(@Param('companyId', ParseIntPipe) companyId: number) {
    return this.reviewsService.findAllByCompany(companyId);
  }

  // --- 3. SỬA REVIEW (UPDATE) - MỚI ---
  @ApiBearerAuth()
  @Roles(Role.Candidate)
  @Patch(':id')
  @ApiOperation({ summary: 'Sửa nội dung review (Chỉ chính chủ)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateReviewDto,
    @Request() req: RequestWithUser,
  ) {
    const userId = req.user.id || req.user.userId;
    return this.reviewsService.update(id, updateDto, userId);
  }

  // --- 4. XÓA REVIEW (DELETE) - MỚI ---
  @ApiBearerAuth()
  @Roles(Role.Candidate, Role.Admin) // Admin cũng có thể xóa nếu vi phạm
  @Delete(':id')
  @ApiOperation({ summary: 'Xóa review (Chính chủ hoặc Admin)' })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: RequestWithUser,
  ) {
    const userId = req.user.id || req.user.userId;
    return this.reviewsService.remove(id, userId);
  }

  // --- 5. VOTE HỮU ÍCH ---
  @ApiBearerAuth()
  @Post(':id/vote')
  @ApiOperation({ summary: 'Vote hữu ích (isHelpful: true/false)' })
  vote(
    @Param('id', ParseIntPipe) id: number,
    @Body('isHelpful') isHelpful: boolean,
    @Request() req: RequestWithUser,
  ) {
    const userId = req.user.id || req.user.userId;
    return this.reviewsService.voteReview(id, userId, isHelpful);
  }
}
