import { ValueObject } from '../../../shared/domain/value-object.base';

interface CitationProps {
  title: string;
  url: string;
  excerpt: string;
  score: number;
}

export class Citation extends ValueObject<CitationProps> {
  private constructor(props: CitationProps) {
    super(props);
  }

  static create(
    title: string,
    url: string,
    excerpt: string,
    score: number,
  ): Citation {
    return new Citation({ title, url, excerpt, score });
  }

  get title(): string {
    return this.props.title;
  }

  get url(): string {
    return this.props.url;
  }

  get excerpt(): string {
    return this.props.excerpt;
  }

  get score(): number {
    return this.props.score;
  }

  toJSON() {
    return {
      title: this.title,
      url: this.url,
      excerpt: this.excerpt,
      score: this.score,
    };
  }
}
