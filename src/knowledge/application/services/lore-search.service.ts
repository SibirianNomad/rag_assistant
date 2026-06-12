import { Injectable, Inject } from '@nestjs/common';
import { EMBEDDING_PORT } from '../../../shared/infrastructure/openai/embedding.port';
import type { EmbeddingPort } from '../../../shared/infrastructure/openai/embedding.port';
import { LoreChunk } from '../../domain/entities/lore-chunk.entity';
import { LORE_CHUNK_REPOSITORY } from '../../domain/repositories/lore-chunk.repository.port';
import type {
  LoreChunkRepositoryPort,
  SimilarChunkResult,
} from '../../domain/repositories/lore-chunk.repository.port';

@Injectable()
export class LoreSearchService {
  constructor(
    @Inject(LORE_CHUNK_REPOSITORY)
    private readonly repository: LoreChunkRepositoryPort,
    @Inject(EMBEDDING_PORT)
    private readonly embeddingPort: EmbeddingPort,
  ) {}

  async findSimilar(
    embedding: number[],
    limit: number,
    gameId?: string,
  ): Promise<SimilarChunkResult[]> {
    return this.repository.findSimilar(embedding, limit, gameId);
  }

  async countByGame(gameId: string): Promise<number> {
    return this.repository.countByGame(gameId);
  }

  async getIngestStats(): Promise<{
    total: number;
    unindexed: number;
    games: Array<{ gameId: string; chunks: number; unindexed: number }>;
  }> {
    const games = await this.repository.countGroupByGame();
    const total = games.reduce((sum, g) => sum + g.chunks, 0);
    const unindexed = await this.repository.countUnembedded();
    const gamesWithUnindexed = await Promise.all(
      games.map(async (g) => ({
        ...g,
        unindexed: await this.repository.countUnembedded(g.gameId),
      })),
    );
    return { total, unindexed, games: gamesWithUnindexed };
  }

  async reindexUnembedded(gameId?: string): Promise<{ reindexed: number }> {
    const chunks = await this.repository.findUnembedded(gameId);
    if (chunks.length === 0) {
      return { reindexed: 0 };
    }

    const batchSize = 10;
    for (let i = 0; i < chunks.length; i += batchSize) {
      const batch = chunks.slice(i, i + batchSize);
      const embeddings = await this.embeddingPort.embedBatch(
        batch.map((chunk) => chunk.text),
      );
      batch.forEach((chunk, index) => {
        chunk.assignEmbedding(embeddings[index]);
      });
      await this.repository.saveMany(batch);
    }

    return { reindexed: chunks.length };
  }
}

export type { SimilarChunkResult, LoreChunk };
