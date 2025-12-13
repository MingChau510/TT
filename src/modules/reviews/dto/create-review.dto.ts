import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  IsBoolean,
} from 'class-validator';
import { EmployeeStatus } from '../../../shared/schemas/review.entity';

export class CreateReviewDto {
  @ApiProperty({ example: 1, description: 'ID công ty được review' })
  @IsInt()
  @IsNotEmpty()
  companyId: number;

  @ApiProperty({ example: 'Môi trường tốt, sếp vui tính' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 5, minimum: 1, maximum: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiProperty({ example: '- Lương thưởng đều đặn\n- Đồng nghiệp thân thiện' })
  @IsString()
  @IsNotEmpty()
  pros: string;

  @ApiProperty({ example: '- OT hơi nhiều\n- Quy trình chưa rõ ràng' })
  @IsString()
  @IsNotEmpty()
  cons: string;

  @ApiProperty({ enum: EmployeeStatus, example: EmployeeStatus.CURRENT })
  @IsEnum(EmployeeStatus)
  employeeStatus: EmployeeStatus;

  @ApiProperty({
    example: true,
    description: 'Ẩn danh tính người review',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isAnonymous?: boolean;
}
