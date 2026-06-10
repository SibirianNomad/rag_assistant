import { Inject, Injectable } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { v4 as uuidv4 } from 'uuid';
import { IngestWikiChunksCommand } from './ingest-wiki-chunks.command';
import { INGEST_QUEUE } from '../../infrastructure/queue/ingest.constants';
import { TextChunkingService } from '../../domain/services/text-chunking.service';
import { LoreChunk } from '../../domain/entities/lore-chunk.entity';
import { ChunkId } from '../../domain/value-objects/chunk-id.vo';
import { GameId } from '../../domain/value-objects/game-id.vo';
import { SourceReference } from '../../domain/value-objects/source-reference.vo';

export interface IngestJobPayload {
  chunks: Array<{
    id: string;
    gameId: string;
    content: string;
    sourceTitle: string;
    sourceUrl: string;
    chunkIndex: number;
  }>;
}

@Injectable()
@CommandHandler(IngestWikiChunksCommand)
export class IngestWikiChunksHandler
  implements ICommandHandler<IngestWikiChunksCommand>
{
  constructor(
    @InjectQueue(INGEST_QUEUE) private readonly ingestQueue: Queue,
    private readonly chunkingService: TextChunkingService,
  ) {}

  async execute(command: IngestWikiChunksCommand): Promise<{ queued: number }> {
    const gameId = GameId.create(command.gameId);
    const payloads: IngestJobPayload['chunks'] = [];

    for (const article of command.articles) {
      const source = SourceReference.create(article.title, article.url);
      const parts = this.chunkingService.chunk(article.content);

      parts.forEach((content, index) => {
        const chunk = LoreChunk.create({
          id: ChunkId.create(uuidv4()),
          gameId,
          content,
          source,
          chunkIndex: index,
        });

        payloads.push({
          id: chunk.id,
          gameId: gameId.value,
          content: chunk.text,
          sourceTitle: source.title,
          sourceUrl: source.url,
          chunkIndex: index,
        });
      });
    }

    const batchSize = 10;
    for (let i = 0; i < payloads.length; i += batchSize) {
      await this.ingestQueue.add('index-chunks', {
        chunks: payloads.slice(i, i + batchSize),
      });
    }

    return { queued: payloads.length };
  }
}
