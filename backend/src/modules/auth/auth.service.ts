import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Customer } from './entities/customer.entity';
import { Pharmacist } from './entities/pharmacist.entity';
import { LoginCustomerDto } from './dto/login-customer.dto';
import { LoginPharmacistDto } from './dto/login-pharmacist.dto';
import { RegisterCustomerDto } from './dto/register-customer.dto';
import { RegisterPharmacistDto } from './dto/register-pharmacist.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
    @InjectRepository(Pharmacist)
    private pharmacistRepository: Repository<Pharmacist>,
    private jwtService: JwtService,
  ) {}

  async registerCustomer(dto: RegisterCustomerDto) {
    const existing = await this.customerRepository.findOne({
      where: [{ email: dto.email }, { phone: dto.phone }],
    });
    if (existing) {
      throw new ConflictException('Customer with this email or phone already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const customer = this.customerRepository.create({
      ...dto,
      passwordHash,
    });
    await this.customerRepository.save(customer);
    return this.generateCustomerToken(customer);
  }

  async loginCustomer(dto: LoginCustomerDto) {
    const customer = await this.customerRepository.findOne({
      where: { email: dto.email },
      select: ['id', 'full_name', 'email', 'phone', 'password_hash', 'created_at'],
    });
    if (!customer) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isValid = await bcrypt.compare(dto.password, customer.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.generateCustomerToken(customer);
  }

  async registerPharmacist(dto: RegisterPharmacistDto) {
    const existing = await this.pharmacistRepository.findOne({
      where: [{ email: dto.email }, { licenseNumber: dto.licenseNumber }],
    });
    if (existing) {
      throw new ConflictException('Pharmacist with this email or license number already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const pharmacist = this.pharmacistRepository.create({
      ...dto,
      passwordHash,
    });
    await this.pharmacistRepository.save(pharmacist);
    return this.generatePharmacistToken(pharmacist);
  }

  async loginPharmacist(dto: LoginPharmacistDto) {
    const pharmacist = await this.pharmacistRepository.findOne({
      where: { email: dto.email },
      select: [
        'id',
        'pharmacy_id',
        'full_name',
        'license_number',
        'email',
        'password_hash',
        'role',
        'created_at',
      ],
      relations: ['pharmacy'],
    });
    if (!pharmacist) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isValid = await bcrypt.compare(dto.password, pharmacist.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!pharmacist.pharmacy?.isActive) {
      throw new UnauthorizedException('Pharmacy is not active');
    }

    return this.generatePharmacistToken(pharmacist);
  }

  async validateCustomer(id: string): Promise<Customer | null> {
    return this.customerRepository.findOne({ where: { id } });
  }

  async validatePharmacist(id: string): Promise<Pharmacist | null> {
    return this.pharmacistRepository.findOne({
      where: { id },
      relations: ['pharmacy'],
    });
  }

  private generateCustomerToken(customer: Customer) {
    const payload = { sub: customer.id, email: customer.email, role: 'customer' };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: customer.id,
        fullName: customer.full_name,
        email: customer.email,
        phone: customer.phone,
        role: 'customer',
      },
    };
  }

  private generatePharmacistToken(pharmacist: Pharmacist) {
    const payload = {
      sub: pharmacist.id,
      email: pharmacist.email,
      pharmacyId: pharmacist.pharmacy_id,
      role: pharmacist.role,
    };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: pharmacist.id,
        fullName: pharmacist.full_name,
        email: pharmacist.email,
        licenseNumber: pharmacist.license_number,
        pharmacyId: pharmacist.pharmacy_id,
        pharmacyName: pharmacist.pharmacy?.name,
        role: pharmacist.role,
      },
    };
  }
}