import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './shared/infrastructure/database/database.module';
import { OpenAiModule } from './shared/infrastructure/openai/openai.module';
import { KnowledgeModule } from './knowledge/knowledge.module';
import { ConversationModule } from './conversation/conversation.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    OpenAiModule,
    KnowledgeModule,
    ConversationModule,
  ],
})
export class AppModule {}
