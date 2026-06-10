import { Citation } from './citation.vo';

export interface LoreAnswerProps {
  text: string;
  citations: Citation[];
  hasContext: boolean;
}

export class LoreAnswer {
  private constructor(private readonly props: LoreAnswerProps) {}

  static fromContext(text: string, citations: Citation[]): LoreAnswer {
    return new LoreAnswer({ text, citations, hasContext: citations.length > 0 });
  }

  static noContext(): LoreAnswer {
    return new LoreAnswer({
      text: 'I could not find relevant lore in the knowledge base for this question. Try rephrasing or ingest more wiki content first.',
      citations: [],
      hasContext: false,
    });
  }

  get answer(): string {
    return this.props.text;
  }

  get citations(): Citation[] {
    return this.props.citations;
  }

  get grounded(): boolean {
    return this.props.hasContext;
  }

  toJSON() {
    return {
      answer: this.answer,
      citations: this.citations.map((c) => c.toJSON()),
      grounded: this.grounded,
    };
  }
}
