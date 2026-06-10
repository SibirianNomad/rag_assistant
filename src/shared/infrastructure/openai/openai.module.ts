import { Global, Module } from '@nestjs/common';
import { CHAT_PORT } from './chat.port';
import { EMBEDDING_PORT } from './embedding.port';
import { OpenAiService } from './openai.service';

@Global()
@Module({
  providers: [
    OpenAiService,
    { provide: EMBEDDING_PORT, useExisting: OpenAiService },
    { provide: CHAT_PORT, useExisting: OpenAiService },
  ],
  exports: [EMBEDDING_PORT, CHAT_PORT, OpenAiService],
})
export class OpenAiModule {}
