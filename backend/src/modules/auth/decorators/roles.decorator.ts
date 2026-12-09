import { SetMetadata } from '@nestjs/common';
import { PharmacistRole } from '../entities/pharmacist.entity';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: PharmacistRole[]) => SetMetadata(ROLES_KEY, roles);