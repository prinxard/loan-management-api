import {
  Controller,
  Get,
  Delete,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { LoansService } from './loans.services';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { LoanFilterDto } from './dto/loan-filter.dto';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class LoansController {
  constructor(private readonly loansService: LoansService) {}

  @Get('loans')
  @Roles(Role.STAFF, Role.ADMIN, Role.SUPER_ADMIN)
  findAll(@Request() req, @Query() filterDto: LoanFilterDto) {
    const { status } = filterDto;
    return this.loansService.findAll(req.user.role, status);
  }

  @Get('loans/:userEmail/get')
  @Roles(Role.STAFF, Role.ADMIN, Role.SUPER_ADMIN)
  findByUserEmail(@Param('userEmail') userEmail: string, @Request() req) {
    return this.loansService.findByUserEmail(userEmail, req.user.role);
  }

  @Get('loans/expired')
  @Roles(Role.STAFF, Role.ADMIN, Role.SUPER_ADMIN)
  findExpired(@Request() req) {
    return this.loansService.findExpired(req.user.role);
  }

  @Delete('loan/:loanId/delete')
  @Roles(Role.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  deleteLoan(@Param('loanId') loanId: string, @Request() req) {
    return this.loansService.delete(loanId, req.user.role);
  }
}