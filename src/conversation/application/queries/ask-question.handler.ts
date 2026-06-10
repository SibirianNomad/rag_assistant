import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { AskQuestionQuery } from './ask-question.query';
import { RagAnswerService } from '../services/rag-answer.service';
import { LoreAnswer } from '../../domain/value-objects/lore-answer.vo';

@QueryHandler(AskQuestionQuery)
export class AskQuestionHandler implements IQueryHandler<AskQuestionQuery> {
  constructor(private readonly ragAnswer: RagAnswerService) {}

  async execute(query: AskQuestionQuery): Promise<LoreAnswer> {
    return this.ragAnswer.answer(query.question, query.gameId);
  }
}
