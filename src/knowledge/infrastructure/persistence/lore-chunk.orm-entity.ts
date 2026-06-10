import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryColumn,
} from 'typeorm';

@Entity('lore_chunks')
@Index(['gameId'])
export class LoreChunkOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ name: 'game_id', type: 'varchar', length: 64 })
  gameId!: string;

  @Column({ type: 'text' })
  content!: string;

  @Column({ name: 'source_title', type: 'varchar', length: 512 })
  sourceTitle!: string;

  @Column({ name: 'source_url', type: 'varchar', length: 1024 })
  sourceUrl!: string;

  @Column({ name: 'chunk_index', type: 'int', default: 0 })
  chunkIndex!: number;

  @Column({
    type: 'text',
    nullable: true,
    transformer: {
      to: (value: number[] | null) =>
        value ? `[${value.join(',')}]` : null,
      from: (value: string | null) =>
        value ? value.slice(1, -1).split(',').map(Number) : null,
    },
  })
  embedding!: number[] | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
