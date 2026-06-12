import { Injectable, Inject } from '@nestjs/common';
import { CHAT_PORT } from '../../../shared/infrastructure/openai/chat.port';
import type { ChatPort } from '../../../shared/infrastructure/openai/chat.port';
import { EMBEDDING_PORT } from '../../../shared/infrastructure/openai/embedding.port';
import type { EmbeddingPort } from '../../../shared/infrastructure/openai/embedding.port';
import {
  LORE_RETRIEVAL_PORT,
} from '../../domain/ports/lore-retrieval.port';
import type { LoreRetrievalPort } from '../../domain/ports/lore-retrieval.port';
import {
  LoreAnsweringDomainService,
  LORE_SYSTEM_PROMPT,
} from '../../domain/services/lore-answering.domain-service';
import { LoreAnswer } from '../../domain/value-objects/lore-answer.vo';

@Injectable()
export class RagAnswerService {
  constructor(
    @Inject(EMBEDDING_PORT) private readonly embeddingPort: EmbeddingPort,
    @Inject(CHAT_PORT) private readonly chatPort: ChatPort,
    @Inject(LORE_RETRIEVAL_PORT)
    private readonly loreRetrieval: LoreRetrievalPort,
    private readonly loreAnswering: LoreAnsweringDomainService,
  ) {}

  async answer(question: string, gameId?: string): Promise<LoreAnswer> {
    const retrievalQuery = this.buildRetrievalQuery(question, gameId);
    const embedding = await this.embeddingPort.embed(retrievalQuery);
    const snippets = await this.loreRetrieval.findRelevant(embedding, 5, gameId);

    if (!this.loreAnswering.hasSufficientContext(snippets)) {
      return LoreAnswer.noContext();
    }

    const relevant = this.loreAnswering.filterRelevant(snippets);
    const context = this.loreAnswering.buildPromptContext(relevant);
    const answerText = await this.chatPort.complete([
      { role: 'system', content: LORE_SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Context:\n${context}\n\nQuestion: ${question}`,
      },
    ]);

    return this.loreAnswering.composeAnswer(answerText, relevant);
  }

  /** Embeddings for questions often diverge from descriptive wiki text — enrich the search query. */
  private buildRetrievalQuery(question: string, gameId?: string): string {
    let query = question.replace(/\s+/g, ' ').trim();
    query = query.replace(
      /^(кто такой|что такое|как нападает|расскажи про|опиши|что известно про)\s+/iu,
      '',
    );
    query = query.replace(/[?.!]+$/u, '').trim();
    if (gameId) {
      const gameWords = gameId.replace(/-/g, ' ');
      if (!query.toLowerCase().includes(gameWords)) {
        query = `${query} ${gameWords}`;
      }
    }
    return query;
  }
}
