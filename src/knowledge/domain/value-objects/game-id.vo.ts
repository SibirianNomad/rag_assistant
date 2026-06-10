import { ValueObject } from '../../../shared/domain/value-object.base';

interface GameIdProps {
  value: string;
}

export class GameId extends ValueObject<GameIdProps> {
  private constructor(props: GameIdProps) {
    super(props);
  }

  static create(value: string): GameId {
    const normalized = value.trim().toLowerCase();
    if (!normalized) {
      throw new Error('GameId cannot be empty');
    }
    return new GameId({ value: normalized });
  }

  get value(): string {
    return this.props.value;
  }
}
