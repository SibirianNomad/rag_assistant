import { AggregateRoot } from '../../../shared/domain/aggregate-root.base';
import { ChunkId } from '../value-objects/chunk-id.vo';
import { GameId } from '../value-objects/game-id.vo';
import { SourceReference } from '../value-objects/source-reference.vo';

export interface LoreChunkProps {
  id: ChunkId;
  gameId: GameId;
  content: string;
  source: SourceReference;
  embedding?: number[];
  chunkIndex: number;
}

export class LoreChunk extends AggregateRoot {
  private readonly gameId: GameId;
  private readonly content: string;
  private readonly source: SourceReference;
  private embedding?: number[];
  private readonly chunkIndex: number;

  private constructor(props: LoreChunkProps) {
    super(props.id.value);
    this.gameId = props.gameId;
    this.content = props.content;
    this.source = props.source;
    this.embedding = props.embedding;
    this.chunkIndex = props.chunkIndex;
  }

  static create(props: LoreChunkProps): LoreChunk {
    if (!props.content.trim()) {
      throw new Error('LoreChunk content cannot be empty');
    }
    return new LoreChunk(props);
  }

  static reconstitute(props: LoreChunkProps): LoreChunk {
    return new LoreChunk(props);
  }

  get chunkId(): ChunkId {
    return ChunkId.create(this._id);
  }

  get game(): GameId {
    return this.gameId;
  }

  get text(): string {
    return this.content;
  }

  get sourceRef(): SourceReference {
    return this.source;
  }

  get index(): number {
    return this.chunkIndex;
  }

  get vector(): number[] | undefined {
    return this.embedding;
  }

  assignEmbedding(embedding: number[]): void {
    this.embedding = embedding;
  }

  isIndexed(): boolean {
    return this.embedding !== undefined && this.embedding.length > 0;
  }
}
