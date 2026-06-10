import { IsArray, IsNotEmpty, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class WikiArticleDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  url!: string;

  @IsString()
  @IsNotEmpty()
  content!: string;
}

export class IngestWikiChunksDto {
  @IsString()
  @IsNotEmpty()
  gameId!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WikiArticleDto)
  articles!: WikiArticleDto[];
}

export class IngestSampleDto {
  @IsOptional()
  @IsString()
  gameId?: string;
}
