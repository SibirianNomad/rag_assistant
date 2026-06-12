import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { ChatMessage, ChatPort } from './chat.port';
import { EmbeddingPort } from './embedding.port';

@Injectable()
export class OpenAiService implements EmbeddingPort, ChatPort {
  private readonly client: OpenAI;
  private readonly embeddingModel: string;
  private readonly chatModel: string;
  private readonly embeddingDimensions: number;

  constructor(private readonly config: ConfigService) {
    this.client = new OpenAI({
      apiKey: this.config.getOrThrow<string>('OPENAI_API_KEY'),
    });
    this.embeddingModel = this.config.get<string>(
      'EMBEDDING_MODEL',
      'text-embedding-3-small',
    );
    this.chatModel = this.config.get<string>('CHAT_MODEL', 'gpt-4o-mini');
    this.embeddingDimensions = parseInt(
      this.config.get<string>('EMBEDDING_DIMENSIONS', '1536'),
      10,
    );
  }

  async embed(text: string): Promise<number[]> {
    const [vector] = await this.embedBatch([text]);
    return vector;
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    const response = await this.client.embeddings.create({
      model: this.embeddingModel,
      input: texts,
      dimensions: this.embeddingDimensions,
    });
    return response.data
      .sort((a, b) => a.index - b.index)
      .map((item) => item.embedding);
  }

  async complete(messages: ChatMessage[]): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: this.chatModel,
      messages,
      temperature: 0.2,
    });
    return response.choices[0]?.message?.content ?? '';
  }
}
