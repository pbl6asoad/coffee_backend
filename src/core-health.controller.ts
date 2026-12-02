import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { DatabaseService } from './services/database/database.service.js';

@Controller('health')
export class CoreHealthController {
  constructor(private readonly database: DatabaseService) {}

  @Get('ready')
  async ready(): Promise<{ status: 'ready' }> {
    try {
      await this.database.checkConnection();
    } catch {
      throw new ServiceUnavailableException('Core database is unavailable');
    }

    return { status: 'ready' };
  }
}
