export interface Loan {
  id: string;
  amount: string;
  maturityDate: string;
  status: 'pending' | 'active';
  applicant: {
    name: string;
    email: string;
    telephone: string;
    totalLoan?: string; // Made optional with ?
  };
  createdAt: string;
}

// Separate interface for full loan data (used internally)
export interface FullLoan {
  id: string;
  amount: string;
  maturityDate: string;
  status: 'pending' | 'active';
  applicant: {
    name: string;
    email: string;
    telephone: string;
    totalLoan: string; 
  };
  createdAt: string;
}