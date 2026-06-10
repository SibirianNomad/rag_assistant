import { Injectable, Inject } from '@nestjs/common';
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
}

export type { SimilarChunkResult, LoreChunk };
