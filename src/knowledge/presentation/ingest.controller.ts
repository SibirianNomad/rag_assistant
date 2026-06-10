import { Body, Controller, Get, Post } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { readFileSync } from 'fs';
import { join } from 'path';
import { IngestWikiChunksCommand } from '../application/commands/ingest-wiki-chunks.command';
import { LoreSearchService } from '../application/services/lore-search.service';
import { IngestSampleDto, IngestWikiChunksDto } from './dto/ingest.dto';

@Controller('ingest')
export class IngestController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly loreSearch: LoreSearchService,
  ) {}

  @Post('wiki')
  async ingestWiki(@Body() dto: IngestWikiChunksDto) {
    const result = await this.commandBus.execute(
      new IngestWikiChunksCommand(dto.gameId, dto.articles),
    );
    return {
      message: 'Chunks queued for indexing',
      ...result,
    };
  }

  @Post('sample')
  async ingestSample(@Body() dto: IngestSampleDto) {
    const gameId = dto.gameId ?? 'elden-ring';
    const filePath = join(process.cwd(), 'data', 'sample', `${gameId}.json`);
    const raw = readFileSync(filePath, 'utf-8');
    const articles = JSON.parse(raw) as Array<{
      title: string;
      url: string;
      content: string;
    }>;

    const result = await this.commandBus.execute(
      new IngestWikiChunksCommand(gameId, articles),
    );

    return {
      message: `Sample lore for "${gameId}" queued for indexing`,
      ...result,
    };
  }

  @Get('stats')
  async stats() {
    const games = ['elden-ring', 'witcher', 'mass-effect'];
    const counts = await Promise.all(
      games.map(async (gameId) => ({
        gameId,
        chunks: await this.loreSearch.countByGame(gameId),
      })),
    );
    return { games: counts };
  }
}
