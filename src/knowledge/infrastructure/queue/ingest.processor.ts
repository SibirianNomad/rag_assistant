import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject, Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { EMBEDDING_PORT } from '../../../shared/infrastructure/openai/embedding.port';
import type { EmbeddingPort } from '../../../shared/infrastructure/openai/embedding.port';
import {
  LORE_CHUNK_REPOSITORY,
} from '../../domain/repositories/lore-chunk.repository.port';
import type { LoreChunkRepositoryPort } from '../../domain/repositories/lore-chunk.repository.port';
import { LoreChunk } from '../../domain/entities/lore-chunk.entity';
import { ChunkId } from '../../domain/value-objects/chunk-id.vo';
import { GameId } from '../../domain/value-objects/game-id.vo';
import { SourceReference } from '../../domain/value-objects/source-reference.vo';
import { IngestJobPayload } from '../../application/commands/ingest-wiki-chunks.handler';
import { INGEST_QUEUE } from './ingest.constants';

@Processor(INGEST_QUEUE)
export class IngestProcessor extends WorkerHost {
  private readonly logger = new Logger(IngestProcessor.name);

  constructor(
    @Inject(LORE_CHUNK_REPOSITORY)
    private readonly repository: LoreChunkRepositoryPort,
    @Inject(EMBEDDING_PORT)
    private readonly embeddingPort: EmbeddingPort,
  ) {
    super();
  }

  async process(job: Job<IngestJobPayload>): Promise<void> {
    const { chunks } = job.data;
    const texts = chunks.map((c) => c.content);
    const embeddings = await this.embeddingPort.embedBatch(texts);

    const domainChunks = chunks.map((payload, i) => {
      const chunk = LoreChunk.create({
        id: ChunkId.create(payload.id),
        gameId: GameId.create(payload.gameId),
        content: payload.content,
        source: SourceReference.create(payload.sourceTitle, payload.sourceUrl),
        chunkIndex: payload.chunkIndex,
      });
      chunk.assignEmbedding(embeddings[i]);
      return chunk;
    });

    await this.repository.saveMany(domainChunks);
    this.logger.log(`Indexed ${domainChunks.length} chunks (job ${job.id})`);
  }
}
