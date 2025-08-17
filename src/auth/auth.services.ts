import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as fs from 'fs';
import * as path from 'path';
import { Staff } from '../types/staff.interface';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  private staffs: Staff[] = [];

  constructor(private jwtService: JwtService) {
    this.loadStaffs();
  }

  private loadStaffs() {
    const filePath = path.join(process.cwd(), 'src/data/staffs.json');
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    this.staffs = JSON.parse(fileContent);
  }

  async validateUser(email: string, password: string): Promise<any> {
    const user = this.staffs.find(staff => staff.email === email);
    
    if (!user) {
      return null;
    }

    if (user.password === password) {
      const { password, ...result } = user;
      return result;
    }
    
    return null;
  }

  async validateUserById(id: number): Promise<any> {
    const user = this.staffs.find(staff => staff.id === id);
    if (user) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;
    const user = await this.validateUser(email, password);
    
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload = { 
      email: user.email, 
      sub: user.id, 
      role: user.role 
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      message: 'Login successful',
    };
  }

  async logout() {
    return {
      message: 'Logout successful',
    };
  }
}