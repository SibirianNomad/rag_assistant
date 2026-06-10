export interface RetrievedLoreSnippetProps {
  content: string;
  sourceTitle: string;
  sourceUrl: string;
  relevanceScore: number;
}

export class RetrievedLoreSnippet {
  readonly content: string;
  readonly sourceTitle: string;
  readonly sourceUrl: string;
  readonly relevanceScore: number;

  private constructor(props: RetrievedLoreSnippetProps) {
    this.content = props.content;
    this.sourceTitle = props.sourceTitle;
    this.sourceUrl = props.sourceUrl;
    this.relevanceScore = props.relevanceScore;
  }

  static create(props: RetrievedLoreSnippetProps): RetrievedLoreSnippet {
    return new RetrievedLoreSnippet(props);
  }

  isRelevant(threshold: number): boolean {
    return this.relevanceScore >= threshold;
  }
}
