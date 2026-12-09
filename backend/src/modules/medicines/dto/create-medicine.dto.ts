import { IsString, IsOptional, MaxLength, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMedicineDto {
  @ApiProperty({ example: 'Tylenol' })
  @IsString()
  @MaxLength(255)
  brand_name: string;

  @ApiProperty({ example: 'Acetaminophen' })
  @IsString()
  @MaxLength(255)
  generic_name: string;

  @ApiProperty({ example: 'Johnson & Johnson', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  manufacturer?: string;

  @ApiProperty({ example: 'Tablet', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  form?: string;

  @ApiProperty({ example: '500mg', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  strength?: string;

  @ApiProperty({ example: false, default: false })
  @IsOptional()
  @IsBoolean()
  requires_rx?: boolean = false;
}