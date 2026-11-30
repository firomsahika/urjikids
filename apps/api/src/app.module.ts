import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { SyncController } from './modules/sync/sync.controller';
import { SyncService } from './modules/sync/sync.service';
import { ContentController } from './modules/content/content.controller';
import { AiController } from './modules/ai/ai.controller';
import { ProfilesController } from './modules/profiles/profiles.controller';

@Module({
  imports: [PrismaModule],
  controllers: [SyncController, ContentController, AiController, ProfilesController],
  providers: [SyncService],
})
export class AppModule {}

