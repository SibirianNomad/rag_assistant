import { Injectable } from '@nestjs/common';
import { LoreSearchService } from '../../../knowledge/application/services/lore-search.service';
import { LoreRetrievalPort } from '../../domain/ports/lore-retrieval.port';
import { RetrievedLoreSnippet } from '../../domain/value-objects/retrieved-lore-snippet.vo';

@Injectable()
export class KnowledgeLoreRetrievalAdapter implements LoreRetrievalPort {
  constructor(private readonly loreSearch: LoreSearchService) {}

  async findRelevant(
    questionEmbedding: number[],
    limit: number,
    gameId?: string,
  ): Promise<RetrievedLoreSnippet[]> {
    const results = await this.loreSearch.findSimilar(
      questionEmbedding,
      limit,
      gameId,
    );

    return results.map((result) =>
      RetrievedLoreSnippet.create({
        content: result.chunk.text,
        sourceTitle: result.chunk.sourceRef.title,
        sourceUrl: result.chunk.sourceRef.url,
        relevanceScore: result.score,
      }),
    );
  }
}
