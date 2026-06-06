'use client';

import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

const SUGGESTED_QUESTIONS = [
  'What is SpaceX\'s revenue and growth trajectory?',
  'What are the key risk factors in the prospectus?',
  'How is SpaceX valued and what is the IPO price range?',
  'What is Starlink\'s revenue contribution?',
  'Who are SpaceX\'s major shareholders post-IPO?',
  'What are SpaceX\'s plans for use of proceeds?',
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendMessage(text: string) {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: text.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    const assistantMessage: Message = { role: 'assistant', content: '' };
    setMessages([...newMessages, assistantMessage]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      });

      if (!response.ok) {
        throw new Error(`Request failed: ${response.statusText}`);
      }

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: 'assistant', content: accumulated };
          return updated;
        });
      }
    } catch (err) {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: 'assistant',
          content: 'Sorry, an error occurred. Please try again.',
        };
        return updated;
      });
    } finally {
      setIsLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  function handleTextareaChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setInput(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 160) + 'px';
  }

  return (
    <div className="flex flex-col h-screen bg-spacex-black">
      {/* Header */}
      <header className="flex-shrink-0 border-b border-spacex-border bg-spacex-dark px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <div className="flex flex-col">
            <h1 className="text-xl font-bold tracking-widest uppercase text-white">
              SpaceX
            </h1>
            <p className="text-xs text-gray-400 tracking-wider uppercase">
              IPO Prospectus 2026 — AI Analysis
            </p>
          </div>
          <div className="ml-auto">
            <span className="text-xs bg-spacex-accent/20 text-blue-400 border border-spacex-accent/40 rounded px-2 py-1 tracking-wider">
              Powered by Claude
            </span>
          </div>
        </div>
      </header>

      {/* Chat area */}
      <main className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
              <div className="mb-3 text-5xl">🚀</div>
              <h2 className="text-2xl font-semibold text-white mb-2">
                SpaceX IPO Prospectus Q&A
              </h2>
              <p className="text-gray-400 max-w-lg mb-10 leading-relaxed">
                Ask anything about the SpaceX IPO — financials, risk factors, valuation,
                Starlink revenue, use of proceeds, and more.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="text-left text-sm px-4 py-3 rounded-lg border border-spacex-border bg-spacex-gray hover:border-spacex-blue hover:bg-spacex-accent/10 text-gray-300 hover:text-white transition-all duration-150"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-full bg-spacex-accent flex items-center justify-center text-xs font-bold text-white mr-3 mt-1 flex-shrink-0">
                    AI
                  </div>
                )}
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-spacex-accent text-white rounded-tr-sm'
                      : 'bg-spacex-gray text-gray-200 rounded-tl-sm border border-spacex-border'
                  }`}
                >
                  {msg.role === 'assistant' ? (
                    <div className="prose-spacex">
                      {msg.content ? (
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      ) : (
                        <span className="inline-flex gap-1 items-center text-gray-500">
                          <span className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce [animation-delay:-0.3s]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce [animation-delay:-0.15s]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce" />
                        </span>
                      )}
                    </div>
                  ) : (
                    msg.content
                  )}
                </div>
                {msg.role === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-gray-600 flex items-center justify-center text-xs font-bold text-white ml-3 mt-1 flex-shrink-0">
                    You
                  </div>
                )}
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>
      </main>

      {/* Input area */}
      <footer className="flex-shrink-0 border-t border-spacex-border bg-spacex-dark px-4 py-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-end gap-3 bg-spacex-gray rounded-2xl border border-spacex-border px-4 py-3 focus-within:border-spacex-blue transition-colors">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleTextareaChange}
              onKeyDown={handleKeyDown}
              placeholder="Ask about the SpaceX IPO prospectus..."
              rows={1}
              disabled={isLoading}
              className="flex-1 bg-transparent text-sm text-gray-200 placeholder-gray-500 resize-none outline-none leading-relaxed disabled:opacity-50"
              style={{ maxHeight: '160px' }}
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={isLoading || !input.trim()}
              className="flex-shrink-0 w-8 h-8 rounded-lg bg-spacex-accent hover:bg-spacex-blue disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              aria-label="Send"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-4 h-4 text-white"
              >
                <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
              </svg>
            </button>
          </div>
          <p className="text-center text-xs text-gray-600 mt-2">
            Answers are based on the SpaceX IPO Prospectus 2026. Not financial advice.
          </p>
        </div>
      </footer>
    </div>
  );
}
