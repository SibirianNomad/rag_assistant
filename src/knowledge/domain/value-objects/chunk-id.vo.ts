import { ValueObject } from '../../../shared/domain/value-object.base';

interface ChunkIdProps {
  value: string;
}

export class ChunkId extends ValueObject<ChunkIdProps> {
  private constructor(props: ChunkIdProps) {
    super(props);
  }

  static create(value: string): ChunkId {
    if (!value?.trim()) {
      throw new Error('ChunkId cannot be empty');
    }
    return new ChunkId({ value });
  }

  get value(): string {
    return this.props.value;
  }
}
