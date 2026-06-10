import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { IngestWikiChunksHandler } from './application/commands/ingest-wiki-chunks.handler';
import { LoreSearchService } from './application/services/lore-search.service';
import { LORE_CHUNK_REPOSITORY } from './domain/repositories/lore-chunk.repository.port';
import { TextChunkingService } from './domain/services/text-chunking.service';
import { LoreChunkOrmEntity } from './infrastructure/persistence/lore-chunk.orm-entity';
import { TypeormLoreChunkRepository } from './infrastructure/persistence/typeorm-lore-chunk.repository';
import { INGEST_QUEUE } from './infrastructure/queue/ingest.constants';
import { IngestProcessor } from './infrastructure/queue/ingest.processor';
import { IngestController } from './presentation/ingest.controller';

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([LoreChunkOrmEntity]),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          host: config.get<string>('REDIS_HOST', 'localhost'),
          port: config.get<number>('REDIS_PORT', 6379),
        },
      }),
    }),
    BullModule.registerQueue({ name: INGEST_QUEUE }),
  ],
  controllers: [IngestController],
  providers: [
    TextChunkingService,
    IngestWikiChunksHandler,
    IngestProcessor,
    LoreSearchService,
    TypeormLoreChunkRepository,
    {
      provide: LORE_CHUNK_REPOSITORY,
      useExisting: TypeormLoreChunkRepository,
    },
  ],
  exports: [LoreSearchService],
})
export class KnowledgeModule {}
