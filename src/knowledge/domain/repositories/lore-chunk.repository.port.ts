import { LoreChunk } from '../entities/lore-chunk.entity';

export interface SimilarChunkResult {
  chunk: LoreChunk;
  score: number;
}

export interface LoreChunkRepositoryPort {
  save(chunk: LoreChunk): Promise<void>;
  saveMany(chunks: LoreChunk[]): Promise<void>;
  findSimilar(
    embedding: number[],
    limit: number,
    gameId?: string,
  ): Promise<SimilarChunkResult[]>;
  countByGame(gameId: string): Promise<number>;
  countGroupByGame(): Promise<Array<{ gameId: string; chunks: number }>>;
  findUnembedded(gameId?: string): Promise<LoreChunk[]>;
  countUnembedded(gameId?: string): Promise<number>;
}

export const LORE_CHUNK_REPOSITORY = Symbol('LORE_CHUNK_REPOSITORY');
