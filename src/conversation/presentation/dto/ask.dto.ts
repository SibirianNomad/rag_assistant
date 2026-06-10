import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class AskDto {
  @IsString()
  @IsNotEmpty()
  question!: string;

  @IsOptional()
  @IsString()
  gameId?: string;
}
