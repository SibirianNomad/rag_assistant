import { RetrievedLoreSnippet } from '../value-objects/retrieved-lore-snippet.vo';

export interface LoreRetrievalPort {
  findRelevant(
    questionEmbedding: number[],
    limit: number,
    gameId?: string,
  ): Promise<RetrievedLoreSnippet[]>;
}

export const LORE_RETRIEVAL_PORT = Symbol('LORE_RETRIEVAL_PORT');
