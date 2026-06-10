import { LoreChunk } from '../../domain/entities/lore-chunk.entity';
import { ChunkId } from '../../domain/value-objects/chunk-id.vo';
import { GameId } from '../../domain/value-objects/game-id.vo';
import { SourceReference } from '../../domain/value-objects/source-reference.vo';
import { LoreChunkOrmEntity } from './lore-chunk.orm-entity';

export class LoreChunkMapper {
  static toDomain(entity: LoreChunkOrmEntity): LoreChunk {
    return LoreChunk.reconstitute({
      id: ChunkId.create(entity.id),
      gameId: GameId.create(entity.gameId),
      content: entity.content,
      source: SourceReference.create(entity.sourceTitle, entity.sourceUrl),
      embedding: entity.embedding ?? undefined,
      chunkIndex: entity.chunkIndex,
    });
  }

  static toOrm(chunk: LoreChunk): LoreChunkOrmEntity {
    const entity = new LoreChunkOrmEntity();
    entity.id = chunk.id;
    entity.gameId = chunk.game.value;
    entity.content = chunk.text;
    entity.sourceTitle = chunk.sourceRef.title;
    entity.sourceUrl = chunk.sourceRef.url;
    entity.chunkIndex = chunk.index;
    entity.embedding = chunk.vector ?? null;
    return entity;
  }
}
