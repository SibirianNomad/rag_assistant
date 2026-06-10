export class AskQuestionQuery {
  constructor(
    public readonly question: string,
    public readonly gameId?: string,
  ) {}
}
