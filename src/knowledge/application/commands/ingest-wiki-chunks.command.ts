export class IngestWikiChunksCommand {
  constructor(
    public readonly gameId: string,
    public readonly articles: Array<{
      title: string;
      url: string;
      content: string;
    }>,
  ) {}
}
