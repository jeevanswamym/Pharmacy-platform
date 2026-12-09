import { Controller, Post, Body, Get, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginCustomerDto } from './dto/login-customer.dto';
import { LoginPharmacistDto } from './dto/login-pharmacist.dto';
import { RegisterCustomerDto } from './dto/register-customer.dto';
import { RegisterPharmacistDto } from './dto/register-pharmacist.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';
import { PharmacistRole } from './entities/pharmacist.entity';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('customer/login')
  @ApiOperation({ summary: 'Customer login' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async loginCustomer(@Body() dto: LoginCustomerDto) {
    return this.authService.loginCustomer(dto);
  }

  @Post('customer/register')
  @ApiOperation({ summary: 'Customer registration' })
  @ApiResponse({ status: 201, description: 'Registration successful' })
  @ApiResponse({ status: 409, description: 'Email or phone already exists' })
  async registerCustomer(@Body() dto: RegisterCustomerDto) {
    return this.authService.registerCustomer(dto);
  }

  @Post('pharmacist/login')
  @ApiOperation({ summary: 'Pharmacist login' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async loginPharmacist(@Body() dto: LoginPharmacistDto) {
    return this.authService.loginPharmacist(dto);
  }

  @Post('pharmacist/register')
  @ApiOperation({ summary: 'Pharmacist registration (admin only)' })
  @ApiResponse({ status: 201, description: 'Registration successful' })
  @ApiResponse({ status: 409, description: 'Email or license number already exists' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PharmacistRole.ADMIN)
  @ApiBearerAuth()
  async registerPharmacist(@Body() dto: RegisterPharmacistDto) {
    return this.authService.registerPharmacist(dto);
  }

  @Get('customer/me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current customer profile' })
  async getCustomerProfile(@Request() req: any) {
    const { passwordHash, ...user } = req.user;
    return user;
  }

  @Get('pharmacist/me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current pharmacist profile' })
  async getPharmacistProfile(@Request() req: any) {
    const { passwordHash, ...user } = req.user;
    return user;
  }
}