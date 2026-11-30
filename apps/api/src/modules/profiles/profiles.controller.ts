import { BadRequestException, Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CreateChildProfileSchema } from '@urjiikids/shared-types';
import { PrismaService } from '../../prisma/prisma.service';

@Controller('api/v1/profiles')
export class ProfilesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get(':parentId')
  async listByParent(@Param('parentId') parentId: string) {
    const children = await this.prisma.childProfile.findMany({
      where: { parentId, deletedAt: null },
      orderBy: { createdAt: 'asc' },
    });
    return { children };
  }

  @Post(':parentId')
  async createProfile(@Param('parentId') parentId: string, @Body() body: unknown) {
    const parsed = CreateChildProfileSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }

    const existingCount = await this.prisma.childProfile.count({
      where: { parentId, deletedAt: null },
    });
    if (existingCount >= 4) {
      throw new BadRequestException('Maximum of 4 child profiles per parent account reached');
    }

    const child = await this.prisma.childProfile.create({
      data: {
        parentId,
        displayName: parsed.data.displayName,
        birthYear: parsed.data.birthYear,
        ageTier: parsed.data.ageTier,
        primaryLearningLang: parsed.data.primaryLearningLang,
        bridgeLang: parsed.data.bridgeLang,
        avatarConfig: parsed.data.avatarConfig,
      },
    });
    return { child };
  }
}

