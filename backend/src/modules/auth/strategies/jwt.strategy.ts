import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private authService: AuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET'),
    });
  }

  async validate(payload: any) {
    if (payload.role === 'customer') {
      const customer = await this.authService.validateCustomer(payload.sub);
      if (!customer) {
        throw new UnauthorizedException();
      }
      return { ...customer, role: 'customer' };
    } else {
      const pharmacist = await this.authService.validatePharmacist(payload.sub);
      if (!pharmacist) {
        throw new UnauthorizedException();
      }
      return { ...pharmacist, role: pharmacist.role };
    }
  }
}