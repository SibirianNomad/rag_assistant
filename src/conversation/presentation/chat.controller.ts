import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { readFileSync } from 'fs';
import { join } from 'path';

@Controller()
export class ChatController {
  @Get()
  chat(@Res() res: Response) {
    const html = readFileSync(
      join(process.cwd(), 'public', 'chat.html'),
      'utf-8',
    );
    res.type('html').send(html);
  }
}
