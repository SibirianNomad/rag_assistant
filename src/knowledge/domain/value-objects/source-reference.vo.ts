import { ValueObject } from '../../../shared/domain/value-object.base';

interface SourceReferenceProps {
  title: string;
  url: string;
}

export class SourceReference extends ValueObject<SourceReferenceProps> {
  private constructor(props: SourceReferenceProps) {
    super(props);
  }

  static create(title: string, url: string): SourceReference {
    if (!title.trim() || !url.trim()) {
      throw new Error('SourceReference requires title and url');
    }
    return new SourceReference({ title: title.trim(), url: url.trim() });
  }

  get title(): string {
    return this.props.title;
  }

  get url(): string {
    return this.props.url;
  }
}
