import { IsOptional, IsIn } from 'class-validator';

export class LoanFilterDto {
  @IsOptional()
  @IsIn(['pending', 'active'])
  status?: 'pending' | 'active';
}