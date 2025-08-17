import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { Loan } from '../types/loan.interface';
import { Role } from '../common/enums/role.enum';

@Injectable()
export class LoansService {
  private loans: Loan[] = [];

  constructor() {
    this.loadLoans();
  }

  private loadLoans() {
    const filePath = path.join(process.cwd(), 'src/data/loans.json');
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    this.loans = JSON.parse(fileContent);
  }

  private saveLoans() {
    const filePath = path.join(process.cwd(), 'src/data/loans.json');
    fs.writeFileSync(filePath, JSON.stringify(this.loans, null, 2));
  }

  private filterLoanDataByRole(loans: Loan[], userRole: string): Loan[] {
    if (userRole === Role.STAFF) {
      return loans.map(loan => ({
        ...loan,
        applicant: {
          ...loan.applicant,
          totalLoan: undefined,
        },
      }));
    }
    return loans; 
  }

  findAll(userRole: string, status?: string): Loan[] {
    let filteredLoans = [...this.loans];

  
    if (status) {
      filteredLoans = filteredLoans.filter(loan => loan.status === status);
    }

    return this.filterLoanDataByRole(filteredLoans, userRole);
  }

  findByUserEmail(email: string, userRole: string): { loans: Loan[] } {
    const userLoans = this.loans.filter(loan => loan.applicant.email === email);
    
    if (userLoans.length === 0) {
      return { loans: [] };
    }

    return {
      loans: this.filterLoanDataByRole(userLoans, userRole),
    };
  }

  findExpired(userRole: string): Loan[] {
    const currentDate = new Date();
    const expiredLoans = this.loans.filter(loan => {
      const maturityDate = new Date(loan.maturityDate);
      return maturityDate < currentDate;
    });

    return this.filterLoanDataByRole(expiredLoans, userRole);
  }

  delete(loanId: string, userRole: string): { message: string } {
    if (userRole !== Role.SUPER_ADMIN) {
      throw new ForbiddenException('Only super administrators can delete loans');
    }

    const loanIndex = this.loans.findIndex(loan => loan.id === loanId);
    
    if (loanIndex === -1) {
      throw new NotFoundException(`Loan with ID ${loanId} not found`);
    }

    this.loans.splice(loanIndex, 1);
    this.saveLoans();

    return {
      message: `Loan with ID ${loanId} has been successfully deleted`,
    };
  }
}