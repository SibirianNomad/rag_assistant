import { Injectable } from '@nestjs/common';

@Injectable()
export class TextChunkingService {
  chunk(text: string, maxChars = 800, overlap = 100): string[] {
    const normalized = text.replace(/\s+/g, ' ').trim();
    if (normalized.length <= maxChars) {
      return [normalized];
    }

    const chunks: string[] = [];
    let start = 0;

    while (start < normalized.length) {
      const end = Math.min(start + maxChars, normalized.length);
      chunks.push(normalized.slice(start, end).trim());
      if (end >= normalized.length) break;
      start = end - overlap;
    }

    return chunks.filter(Boolean);
  }
}
