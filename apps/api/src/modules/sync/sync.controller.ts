import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { SyncBatchRequestSchema } from '@urjiikids/shared-types';
import { SyncService } from './sync.service';

@Controller('api/v1/sync')
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Post()
  async syncBatch(@Body() body: unknown) {
    const parsed = SyncBatchRequestSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({
        message: 'Invalid sync batch payload',
        issues: parsed.error.flatten(),
      });
    }
    return this.syncService.processSyncBatch(parsed.data);
  }
}

