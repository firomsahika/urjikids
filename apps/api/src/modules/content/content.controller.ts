import { Controller, Get, Query } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import type { AgeTier, SubjectCategory } from '@urjiikids/shared-types';

@Controller('api/v1/content')
export class ContentController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('packs')
  async listPacks(
    @Query('ageTier') ageTier?: AgeTier,
    @Query('subject') subject?: SubjectCategory,
  ) {
    const packs = await this.prisma.contentPack.findMany({
      where: {
        ...(ageTier ? { ageTier } : {}),
        ...(subject ? { subject } : {}),
      },
      orderBy: [{ ageTier: 'asc' }, { subject: 'asc' }, { version: 'desc' }],
    });

    return {
      packs: packs.map((p) => ({
        ...p,
        bundleSizeBytes: Number(p.bundleSizeBytes),
      })),
    };
  }
}

