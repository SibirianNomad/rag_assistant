import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { DataSource, Repository } from 'typeorm';
import { LoreChunk } from '../../domain/entities/lore-chunk.entity';
import {
  LoreChunkRepositoryPort,
  SimilarChunkResult,
} from '../../domain/repositories/lore-chunk.repository.port';
import { LoreChunkMapper } from './lore-chunk.mapper';
import { LoreChunkOrmEntity } from './lore-chunk.orm-entity';

@Injectable()
export class TypeormLoreChunkRepository
  implements LoreChunkRepositoryPort, OnModuleInit
{
  private readonly dimensions: number;

  constructor(
    @InjectRepository(LoreChunkOrmEntity)
    private readonly repo: Repository<LoreChunkOrmEntity>,
    private readonly dataSource: DataSource,
    config: ConfigService,
  ) {
    this.dimensions = parseInt(
      config.get<string>('EMBEDDING_DIMENSIONS', '1536'),
      10,
    );
  }

  async onModuleInit(): Promise<void> {
    await this.dataSource.query(`CREATE EXTENSION IF NOT EXISTS vector`);
    await this.dataSource.query(`
      DO $$ BEGIN
        ALTER TABLE lore_chunks
          ALTER COLUMN embedding TYPE vector(${this.dimensions})
          USING CASE
            WHEN embedding IS NULL THEN NULL
            ELSE embedding::vector
          END;
      EXCEPTION
        WHEN undefined_table THEN NULL;
        WHEN others THEN NULL;
      END $$;
    `);
    await this.dataSource.query(`
      DO $$ BEGIN
        CREATE INDEX idx_lore_chunks_embedding
        ON lore_chunks USING ivfflat (embedding vector_cosine_ops)
        WITH (lists = 100);
      EXCEPTION
        WHEN duplicate_table THEN NULL;
        WHEN others THEN NULL;
      END $$;
    `);
  }

  async save(chunk: LoreChunk): Promise<void> {
    const entity = LoreChunkMapper.toOrm(chunk);
    await this.repo.save(entity);
    if (chunk.vector) {
      await this.updateEmbedding(chunk.id, chunk.vector);
    }
  }

  async saveMany(chunks: LoreChunk[]): Promise<void> {
    for (const chunk of chunks) {
      await this.save(chunk);
    }
  }

  async findSimilar(
    embedding: number[],
    limit: number,
    gameId?: string,
  ): Promise<SimilarChunkResult[]> {
    const vectorLiteral = `[${embedding.join(',')}]`;
    const rows: Array<{
      id: string;
      game_id: string;
      content: string;
      source_title: string;
      source_url: string;
      chunk_index: number;
      score: string;
    }> = await this.dataSource.query(
      `
      SELECT id, game_id, content, source_title, source_url, chunk_index,
             1 - (embedding <=> $1::vector) AS score
      FROM lore_chunks
      WHERE embedding IS NOT NULL
        AND ($3::text IS NULL OR game_id = $3)
      ORDER BY embedding <=> $1::vector
      LIMIT $2
      `,
      [vectorLiteral, limit, gameId ?? null],
    );

    return rows.map((row) => {
      const entity = new LoreChunkOrmEntity();
      entity.id = row.id;
      entity.gameId = row.game_id;
      entity.content = row.content;
      entity.sourceTitle = row.source_title;
      entity.sourceUrl = row.source_url;
      entity.chunkIndex = row.chunk_index;
      return {
        chunk: LoreChunkMapper.toDomain(entity),
        score: parseFloat(row.score),
      };
    });
  }

  async countByGame(gameId: string): Promise<number> {
    return this.repo.count({ where: { gameId } });
  }

  async countGroupByGame(): Promise<Array<{ gameId: string; chunks: number }>> {
    const rows: Array<{ gameId: string; chunks: number }> =
      await this.dataSource.query(`
      SELECT game_id AS "gameId", COUNT(*)::int AS chunks
      FROM lore_chunks
      GROUP BY game_id
      ORDER BY game_id
    `);
    return rows;
  }

  async findUnembedded(gameId?: string): Promise<LoreChunk[]> {
    const rows: Array<{
      id: string;
      game_id: string;
      content: string;
      source_title: string;
      source_url: string;
      chunk_index: number;
    }> = await this.dataSource.query(
      `
      SELECT id, game_id, content, source_title, source_url, chunk_index
      FROM lore_chunks
      WHERE embedding IS NULL
        AND ($1::text IS NULL OR game_id = $1)
      ORDER BY created_at ASC
      `,
      [gameId ?? null],
    );

    return rows.map((row) => {
      const entity = new LoreChunkOrmEntity();
      entity.id = row.id;
      entity.gameId = row.game_id;
      entity.content = row.content;
      entity.sourceTitle = row.source_title;
      entity.sourceUrl = row.source_url;
      entity.chunkIndex = row.chunk_index;
      entity.embedding = null;
      return LoreChunkMapper.toDomain(entity);
    });
  }

  async countUnembedded(gameId?: string): Promise<number> {
    const rows: Array<{ count: string }> = await this.dataSource.query(
      `
      SELECT COUNT(*)::int AS count
      FROM lore_chunks
      WHERE embedding IS NULL
        AND ($1::text IS NULL OR game_id = $1)
      `,
      [gameId ?? null],
    );
    return Number(rows[0]?.count ?? 0);
  }

  private async updateEmbedding(id: string, embedding: number[]): Promise<void> {
    const vectorLiteral = `[${embedding.join(',')}]`;
    await this.dataSource.query(
      `UPDATE lore_chunks SET embedding = $1::vector WHERE id = $2`,
      [vectorLiteral, id],
    );
  }
}
