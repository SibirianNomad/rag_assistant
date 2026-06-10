import { Injectable } from '@nestjs/common';
import { RetrievedLoreSnippet } from '../value-objects/retrieved-lore-snippet.vo';
import { Citation } from '../value-objects/citation.vo';

@Injectable()
export class ContextBuilderService {
  buildContext(snippets: RetrievedLoreSnippet[]): string {
    return snippets
      .map(
        (snippet, i) =>
          `[${i + 1}] ${snippet.sourceTitle}\n${snippet.content}`,
      )
      .join('\n\n---\n\n');
  }

  buildCitations(snippets: RetrievedLoreSnippet[]): Citation[] {
    return snippets.map((snippet) =>
      Citation.create(
        snippet.sourceTitle,
        snippet.sourceUrl,
        snippet.content.slice(0, 240),
        snippet.relevanceScore,
      ),
    );
  }
}
