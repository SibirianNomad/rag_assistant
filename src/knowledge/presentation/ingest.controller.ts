import { Body, Controller, Get, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { readFileSync } from 'fs';
import { join } from 'path';
import { CommandBus } from '@nestjs/cqrs';
import { IngestWikiChunksCommand } from '../application/commands/ingest-wiki-chunks.command';
import { LoreSearchService } from '../application/services/lore-search.service';
import { IngestSampleDto, IngestWikiChunksDto } from './dto/ingest.dto';

@Controller('ingest')
export class IngestController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly loreSearch: LoreSearchService,
  ) {}

  @Get()
  ingestUi(@Res() res: Response) {
    const html = readFileSync(
      join(process.cwd(), 'public', 'ingest.html'),
      'utf-8',
    );
    res.type('html').send(html);
  }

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
    return this.loreSearch.getIngestStats();
  }

  @Post('reindex')
  async reindex(@Body() dto: IngestSampleDto) {
    const result = await this.loreSearch.reindexUnembedded(dto.gameId);
    return {
      message:
        result.reindexed > 0
          ? `Indexed ${result.reindexed} chunks without embeddings`
          : 'All chunks are already indexed',
      ...result,
    };
  }
}
