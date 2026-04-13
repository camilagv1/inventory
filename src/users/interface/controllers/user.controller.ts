import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

import { Roles } from '../../../auth/infrastructure/decorators/roles.decorator';
import { RolesGuard } from '../../../auth/infrastructure/guards/roles/roles.guard';
import { ResponseMessage } from '../../../shared/decorators/response-message.decorator';
import { CreateUserUseCase } from '../../application/use-cases/create-user.use-case';
import { DeleteUserUseCase } from '../../application/use-cases/delete-user.use-case';
import { FindUserByIdUseCase } from '../../application/use-cases/find-user-by-id.use-case';
import { FindUsersUseCase } from '../../application/use-cases/find-users.use-case';
import { UpdateUserUseCase } from '../../application/use-cases/update-user.use-case';
import { CreateUserDto } from '../dtos/create-user.dto';
import { UpdateUserDto } from '../dtos/update-user.dto';
import { JwtAuthGuard } from 'src/auth/infrastructure/guards/jwt-auth/jwt-auth.guard';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class UserController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly findUsersUseCase: FindUsersUseCase,
    private readonly findUserByIdUseCase: FindUserByIdUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
  ) {}

  @ApiOperation({ summary: 'Lista usuarios con paginacion' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @Get()
  @ResponseMessage('Users retrieved successfully')
  findAll(@Query() query: Record<string, unknown>) {
    return this.findUsersUseCase.execute(query);
  }

  @ApiOperation({ summary: 'Detalle de usuario' })
  @ApiParam({ name: 'id' })
  @Get(':id')
  @ResponseMessage('User retrieved successfully')
  findOne(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.findUserByIdUseCase.execute(id);
  }

  @ApiOperation({ summary: 'Crear usuario y asignar bodega' })
  @ApiBody({ type: CreateUserDto })
  @Post()
  @ResponseMessage('User created successfully')
  create(@Body() dto: CreateUserDto) {
    return this.createUserUseCase.execute(dto);
  }

  @ApiOperation({ summary: 'Actualizar usuario o reasignar bodega' })
  @ApiParam({ name: 'id' })
  @Patch(':id')
  @ResponseMessage('User updated successfully')
  update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdateUserDto,
  ) {
    return this.updateUserUseCase.execute(id, dto);
  }

  @ApiOperation({ summary: 'Soft delete de usuario' })
  @ApiParam({ name: 'id' })
  @Delete(':id')
  @ResponseMessage('User deleted successfully')
  remove(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.deleteUserUseCase.execute(id);
  }
}
