import { Body, Controller, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';

import { ResponseMessage } from '../../../shared/decorators/response-message.decorator';
import { LoginUseCase } from '../../application/use-cases/login/login.use-case';
import { LoginDto, RefreshTokenDto } from '../dto/login.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly loginUseCase: LoginUseCase) {}

  @ApiOperation({
    summary: 'Autenticacion de usuario y retorno de access y refresh token',
  })
  @ApiBody({ type: LoginDto })
  @Post('login')
  @ResponseMessage('Authentication successful')
  login(
    @Body() dto: LoginDto,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    return this.loginUseCase.execute(dto.email, dto.password);
  }

  @ApiOperation({
    summary: 'Renueva el access token usando el refresh token',
  })
  @ApiBody({ type: RefreshTokenDto })
  @Post('refresh')
  @ResponseMessage('Access token refreshed successfully')
  refresh(@Body() dto: RefreshTokenDto): Promise<{ accessToken: string }> {
    return this.loginUseCase.refresh(dto.refreshToken);
  }
}
