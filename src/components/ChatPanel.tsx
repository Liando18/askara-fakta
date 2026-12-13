import { useEffect, useRef, useState } from 'react';
import { ArrowUp, SquarePen } from 'lucide-react';
import type { ChatMessage } from '../types';
import { askChat, HAS_API_KEY } from '../services/api';
import { CHAT_SUGGESTIONS } from '../data/suggestions';
import { clearChat, loadChat, saveChat } from '../lib/storage';
import { takePendingInput } from '../lib/pending';
import { uid } from '../lib/utils';
import { ResultCard } from './ResultCard';
import { Logo } from './Logo';

export function ChatPanel() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadChat());
  const [input, setInput] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [initialQuestion] = useState(() => takePendingInput('chat'));
  const sentInitial = useRef(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [messages, pending]);

  useEffect(() => {
    const element = textareaRef.current;
    if (!element) return;
    element.style.height = 'auto';
    element.style.height = `${Math.min(element.scrollHeight, 180)}px`;
  }, [input]);

  useEffect(() => {
    saveChat(messages);
  }, [messages]);

  useEffect(() => {
    if (!pending) return;
    const id = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(id);
  }, [pending]);

  async function send(question: string) {
    const trimmed = question.trim();
    if (!trimmed || pending || !HAS_API_KEY) return;

    setError(null);
    setInput('');
    setElapsed(0);
    const history = messages;
    const userMessage: ChatMessage = {
      id: uid('msg'),
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    const assistantId = uid('msg');
    setMessages((current) => [
      ...current,
      userMessage,
      { id: assistantId, role: 'assistant', content: '', createdAt: new Date().toISOString(), streaming: true },
    ]);
    setStreamingId(assistantId);
    setPending(true);

    try {
      const reply = await askChat(history, trimmed, (partial) => {
        setMessages((current) =>
          current.map((message) => (message.id === assistantId ? { ...message, content: partial } : message)),
        );
      });
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantId
            ? { ...message, content: reply.answer, result: reply.result, streaming: false }
            : message,
        ),
      );
    } catch (cause) {
      setMessages((current) =>
        current.filter((message) => message.id !== assistantId || message.content.trim() !== ''),
      );
      setError(cause instanceof Error ? cause.message : 'Terjadi kesalahan saat memeriksa klaim.');
    } finally {
      setStreamingId(null);
      setPending(false);
      textareaRef.current?.focus();
    }
  }

  useEffect(() => {
    if (!initialQuestion || sentInitial.current) return;
    sentInitial.current = true;
    void send(initialQuestion);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuestion]);

  function startNewChat() {
    setMessages([]);
    setError(null);
    clearChat();
    textareaRef.current?.focus();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Enter' || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    if (event.nativeEvent.isComposing || event.keyCode === 229 || event.repeat) return;
    void send(input);
  }

  const empty = messages.length === 0;

  return (
    <section className="flex flex-col gap-4" aria-label="Askara">
      <div className="card flex min-h-[26rem] flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-medium text-ink">Askara</h2>
            <p className="truncate text-xs text-ink-3">Asisten AI pemeriksa informasi</p>
          </div>
          {!empty && (
            <button
              type="button"
              onClick={startNewChat}
              className="btn btn-ghost shrink-0 px-2 text-sm whitespace-nowrap sm:px-3"
            >
              <SquarePen className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Percakapan baru</span>
              <span className="sm:hidden">Baru</span>
            </button>
          )}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-5" role="log" aria-live="polite" aria-label="Percakapan">
          {empty ? (
            <div className="space-y-5 py-4">
              <div className="flex gap-3">
                <Logo className="mt-0.5 h-7 w-auto shrink-0" />
                <div className="max-w-prose space-y-2">
                  <p className="font-display text-xl leading-snug font-medium text-ink">
                    Halo, saya Askara.
                  </p>
                  <p className="text-sm leading-relaxed text-ink-2">
                    Tulis klaim yang ingin diperiksa. Saya akan menjelaskan apakah klaim itu didukung fakta, perlu
                    dicek lagi, atau berindikasi hoaks, lengkap dengan dasar pemeriksaan dan rujukannya.
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold tracking-wide text-ink-3 uppercase">Contoh pertanyaan</p>
                <ul className="flex flex-wrap gap-2">
                  {CHAT_SUGGESTIONS.map((suggestion) => (
                    <li key={suggestion}>
                      <button
                        type="button"
                        className="chip text-left"
                        onClick={() => void send(suggestion)}
                        disabled={!HAS_API_KEY || pending}
                      >
                        {suggestion}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            messages.map((message) =>
              message.role === 'user' ? (
                <div key={message.id} className="animate-rise flex justify-end">
                  <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-brand px-4 py-2.5 text-sm leading-relaxed text-on-brand sm:max-w-[75%]">
                    {message.content}
                  </p>
                </div>
              ) : (
                <div key={message.id} className="animate-rise space-y-3">
                  <div className="flex gap-3">
                    <Logo className="mt-1 h-6 w-auto shrink-0" />
                    <div className="max-w-prose space-y-3 text-sm leading-relaxed text-ink">
                      {message.streaming && message.content.trim() === '' ? (
                        <p className="flex items-center gap-1.5 text-ink-2">
                          <span>Menyusun jawaban</span>
                          <span className="typing-dot h-1.5 w-1.5 rounded-full bg-ink-3" aria-hidden="true" />
                          <span className="typing-dot h-1.5 w-1.5 rounded-full bg-ink-3" style={{ animationDelay: '150ms' }} aria-hidden="true" />
                          <span className="typing-dot h-1.5 w-1.5 rounded-full bg-ink-3" style={{ animationDelay: '300ms' }} aria-hidden="true" />
                        </p>
                      ) : (
                        <p className="whitespace-pre-line">
                          {message.content}
                          {message.streaming && (
                            <span className="ml-0.5 inline-block h-[0.9em] w-[2px] translate-y-[0.1em] animate-caret bg-brand align-baseline" aria-hidden="true" />
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                  {message.result && !message.streaming && <ResultCard result={message.result} />}
                </div>
              ),
            )
          )}

          {pending && !streamingId && (
            <div className="flex items-center gap-3">
              <Logo className="h-6 w-auto shrink-0" />
              <p className="flex items-center gap-1.5 text-sm text-ink-2">
                <span>{elapsed > 0 ? `Memeriksa klaim · ${elapsed} detik` : 'Memeriksa klaim'}</span>
                <span className="typing-dot h-1.5 w-1.5 rounded-full bg-ink-3" aria-hidden="true" />
                <span className="typing-dot h-1.5 w-1.5 rounded-full bg-ink-3" style={{ animationDelay: '150ms' }} aria-hidden="true" />
                <span className="typing-dot h-1.5 w-1.5 rounded-full bg-ink-3" style={{ animationDelay: '300ms' }} aria-hidden="true" />
              </p>
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-lg border border-hoaks/40 bg-hoaks-soft px-3 py-2 text-sm text-hoaks">
              {error}
            </p>
          )}

          <div ref={endRef} />
        </div>

        <form
          className="border-t border-line bg-surface p-3 sm:p-4"
          onSubmit={(event) => {
            event.preventDefault();
            void send(input);
          }}
        >
          <label htmlFor="chat-input" className="sr-only">
            Tulis klaim yang ingin diperiksa
          </label>
          <div className="flex items-end gap-2">
            <textarea
              id="chat-input"
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              disabled={!HAS_API_KEY}
              placeholder="Tulis klaim yang ingin diperiksa"
              className="field max-h-[180px] min-h-[48px] resize-none disabled:opacity-60"
            />
            <button
              type="submit"
              className="btn btn-primary h-11 w-11 shrink-0 px-0"
              disabled={pending || input.trim() === '' || !HAS_API_KEY}
              aria-label="Kirim pertanyaan"
            >
              <ArrowUp className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-2 text-xs text-ink-3">
            Enter untuk mengirim, Shift + Enter untuk baris baru. Percakapan hanya tersimpan selama tab ini terbuka.
          </p>
        </form>
      </div>
    </section>
  );
}
