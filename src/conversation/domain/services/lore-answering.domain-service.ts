import { Injectable } from '@nestjs/common';
import { RetrievedLoreSnippet } from '../value-objects/retrieved-lore-snippet.vo';
import { LoreAnswer } from '../value-objects/lore-answer.vo';
import { ContextBuilderService } from './context-builder.service';

export const RELEVANCE_THRESHOLD = 0.22;

export const LORE_SYSTEM_PROMPT = `You are a Game Lore assistant. Answer ONLY using the provided context from game wikis.
Rules:
- If the context does not contain enough information, say you don't know based on the available lore.
- Do NOT invent facts, characters, or events not present in the context.
- Be concise but informative.
- When referencing facts, mention the source title in parentheses when helpful.
- Respond in the same language as the user's question.`;

@Injectable()
export class LoreAnsweringDomainService {
  constructor(private readonly contextBuilder: ContextBuilderService) {}

  hasSufficientContext(snippets: RetrievedLoreSnippet[]): boolean {
    return this.filterRelevant(snippets).length > 0;
  }

  filterRelevant(snippets: RetrievedLoreSnippet[]): RetrievedLoreSnippet[] {
    return snippets.filter((s) => s.isRelevant(RELEVANCE_THRESHOLD));
  }

  buildPromptContext(snippets: RetrievedLoreSnippet[]): string {
    return this.contextBuilder.buildContext(snippets);
  }

  composeAnswer(answerText: string, snippets: RetrievedLoreSnippet[]): LoreAnswer {
    const citations = this.contextBuilder.buildCitations(snippets);
    return LoreAnswer.fromContext(answerText, citations);
  }
}
