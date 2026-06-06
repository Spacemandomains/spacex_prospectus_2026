import Anthropic from '@anthropic-ai/sdk';
import { readFileSync } from 'fs';
import { join } from 'path';

export const maxDuration = 60;

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

let cachedPdfBase64: string | null = null;

function getPdfBase64(): string {
  if (!cachedPdfBase64) {
    const pdfPath = join(process.cwd(), 'SPCXLVred.pdf');
    cachedPdfBase64 = readFileSync(pdfPath).toString('base64');
  }
  return cachedPdfBase64;
}

type Message = { role: 'user' | 'assistant'; content: string };

export async function POST(request: Request) {
  const { messages }: { messages: Message[] } = await request.json();

  if (!messages || messages.length === 0) {
    return new Response('No messages provided', { status: 400 });
  }

  const pdfBase64 = getPdfBase64();

  const apiMessages = messages.map((msg, index) => {
    if (index === 0 && msg.role === 'user') {
      return {
        role: 'user' as const,
        content: [
          {
            type: 'document' as const,
            source: {
              type: 'base64' as const,
              media_type: 'application/pdf' as const,
              data: pdfBase64,
            },
            cache_control: { type: 'ephemeral' as const },
          },
          {
            type: 'text' as const,
            text: msg.content,
          },
        ],
      };
    }
    return {
      role: msg.role,
      content: msg.content,
    };
  }) as Anthropic.MessageParam[];

  const stream = anthropic.messages.stream({
    model: 'claude-opus-4-8',
    max_tokens: 2048,
    thinking: { type: 'adaptive' },
    system:
      'You are an expert financial analyst helping users understand the SpaceX IPO prospectus. Answer questions accurately and thoroughly based on the document provided. When referencing specific figures, sections, or data, cite the relevant part of the prospectus.',
    messages: apiMessages,
  });

  const readable = new ReadableStream({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (
            event.type === 'content_block_delta' &&
            event.delta.type === 'text_delta'
          ) {
            controller.enqueue(new TextEncoder().encode(event.delta.text));
          }
        }
      } catch (err) {
        controller.error(err);
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-cache',
    },
  });
}
