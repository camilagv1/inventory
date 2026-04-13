declare module 'passport-jwt' {
  export type JwtFromRequestFunction = (req: unknown) => string | null;

  export interface StrategyOptions {
    jwtFromRequest: JwtFromRequestFunction;
    secretOrKey: string;
    ignoreExpiration?: boolean;
    passReqToCallback?: boolean;
    issuer?: string | string[];
    audience?: string | string[];
    algorithms?: string[];
  }

  export class Strategy {
    constructor(options: StrategyOptions, verify?: unknown);
  }

  export const ExtractJwt: {
    fromAuthHeaderAsBearerToken(): JwtFromRequestFunction;
  };
}
