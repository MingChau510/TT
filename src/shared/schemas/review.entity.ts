import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Company } from './company.entity'; // Đảm bảo đã import đúng
import { User } from './user.entity';

export enum EmployeeStatus {
  CURRENT = 'current', // Nhân viên hiện tại
  FORMER = 'former', // Nhân viên cũ
}

export enum ReviewStatus {
  PENDING = 'pending', // Chờ duyệt (nếu cần kiểm duyệt)
  APPROVED = 'approved', // Đã hiện
  HIDDEN = 'hidden', // Đã ẩn (do vi phạm)
}

@Entity('reviews')
export class Review {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string; // VD: "Sếp trẻ nên cũng tâm lý..."

  @Column({ type: 'int' })
  rating: number; // 1 đến 5

  @Column({ type: 'text' })
  pros: string; // Ưu điểm

  @Column({ type: 'text' })
  cons: string; // Nhược điểm

  @Column({
    type: 'enum',
    enum: EmployeeStatus,
    default: EmployeeStatus.CURRENT,
  })
  employeeStatus: EmployeeStatus;

  @Column({ default: 0 })
  helpfulCount: number; // Số người thấy có ích

  @Column({ default: 0 })
  notHelpfulCount: number; // Số người thấy không có ích

  @Column({
    type: 'enum',
    enum: ReviewStatus,
    default: ReviewStatus.APPROVED, // Mặc định hiện luôn
  })
  status: ReviewStatus;

  @Column({ default: false })
  isAnonymous: boolean; // Review ẩn danh hay hiện tên

  // Quan hệ
  @ManyToOne(() => Company, (company) => company.reviews, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
