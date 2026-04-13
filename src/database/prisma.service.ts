import {
  Logger,
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    await this.$connect();
    this.logger.log(
      JSON.stringify({
        event: 'prisma_connected',
        context: PrismaService.name,
      }),
    );
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log(
      JSON.stringify({
        event: 'prisma_disconnected',
        context: PrismaService.name,
      }),
    );
  }
}
