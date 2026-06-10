import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { KnowledgeModule } from '../knowledge/knowledge.module';
import { AskQuestionHandler } from './application/queries/ask-question.handler';
import { RagAnswerService } from './application/services/rag-answer.service';
import { LORE_RETRIEVAL_PORT } from './domain/ports/lore-retrieval.port';
import { ContextBuilderService } from './domain/services/context-builder.service';
import { LoreAnsweringDomainService } from './domain/services/lore-answering.domain-service';
import { KnowledgeLoreRetrievalAdapter } from './infrastructure/adapters/knowledge-lore-retrieval.adapter';
import { AskController } from './presentation/ask.controller';
import { ChatController } from './presentation/chat.controller';

@Module({
  imports: [CqrsModule, KnowledgeModule],
  controllers: [AskController, ChatController],
  providers: [
    RagAnswerService,
    ContextBuilderService,
    LoreAnsweringDomainService,
    AskQuestionHandler,
    KnowledgeLoreRetrievalAdapter,
    {
      provide: LORE_RETRIEVAL_PORT,
      useExisting: KnowledgeLoreRetrievalAdapter,
    },
  ],
})
export class ConversationModule {}
