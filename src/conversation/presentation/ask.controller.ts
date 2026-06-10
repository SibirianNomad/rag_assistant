import { Body, Controller, Post } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { AskQuestionQuery } from '../application/queries/ask-question.query';
import { AskDto } from './dto/ask.dto';

@Controller('ask')
export class AskController {
  constructor(private readonly queryBus: QueryBus) {}

  @Post()
  async ask(@Body() dto: AskDto) {
    const result = await this.queryBus.execute(
      new AskQuestionQuery(dto.question, dto.gameId),
    );
    return result.toJSON();
  }
}
