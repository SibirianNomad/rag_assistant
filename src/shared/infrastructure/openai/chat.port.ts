export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatPort {
  complete(messages: ChatMessage[]): Promise<string>;
}

export const CHAT_PORT = Symbol('CHAT_PORT');
