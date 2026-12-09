import { IsEmail, IsString, MinLength, MaxLength, IsEnum, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PharmacistRole } from '../entities/pharmacist.entity';

export class RegisterPharmacistDto {
  @ApiProperty({ example: 'PHARMACY-UUID-HERE' })
  @IsUUID()
  pharmacy_id: string;

  @ApiProperty({ example: 'Jane Smith' })
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  full_name: string;

  @ApiProperty({ example: 'PHARM-12345' })
  @IsString()
  @MinLength(5)
  @MaxLength(100)
  license_number: string;

  @ApiProperty({ example: 'jane@pharmacy.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @MinLength(6)
  @MaxLength(50)
  password: string;

  @ApiProperty({ enum: PharmacistRole, default: PharmacistRole.PHARMACIST, required: false })
  @IsEnum(PharmacistRole)
  role?: PharmacistRole = PharmacistRole.PHARMACIST;
}