import { useCallback, useRef, useState } from 'react';
import { ArrowRight, MessageSquare } from 'lucide-react';
import { ChatPanel, type ChatMessage } from './components/ChatPanel';

function formatTimestamp(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

const QUICK_TOPICS = [
  {
    category: 'Programs',
    label: 'Which +2 streams and bachelor’s courses can I study at Dang Valley?',
  },
  {
    category: 'Scholarships',
    label: 'What scholarship can I get with my SEE GPA, and how do I apply?',
  },
  {
    category: 'Admissions',
    label: 'When is the entrance exam held, and what documents should I bring?',
  },
  {
    category: 'Campus Life',
    label: 'Tell me about Morning & Day shifts, bus routes, labs, and our teachers.',
  },
];

export default function App() {
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState<string>('');
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [bgError, setBgError] = useState<boolean>(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  const handleStopStreaming = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsStreaming(false);
  }, []);

  const handleClearChat = useCallback(() => {
    if (isStreaming) {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
      setIsStreaming(false);
    }
    setMessages([]);
    setInputValue('');
  }, [isStreaming]);

  const handleSendMessage = useCallback(
    async (overrideText?: string) => {
      const text = (overrideText ?? inputValue).trim();
      if (!text || isStreaming) return;

      if (!overrideText) {
        setInputValue('');
      }
      setIsChatOpen(true);

      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: text,
        timestamp: formatTimestamp(),
      };

      const assistantId = `assistant-${Date.now() + 1}`;
      const assistantPlaceholder: ChatMessage = {
        id: assistantId,
        role: 'assistant',
        content: '',
        timestamp: formatTimestamp(),
      };

      const conversationHistory = [...messages, userMessage];
      setMessages([...conversationHistory, assistantPlaceholder]);
      setIsStreaming(true);

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            messages: conversationHistory.map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
        });

        if (!response.ok) {
          let errMessage = `Request failed (${response.status})`;
          try {
            const errData = await response.json();
            if (errData?.error) errMessage = errData.error;
          } catch {
            // ignore json parse error
          }
          throw new Error(errMessage);
        }

        if (!response.body) {
          throw new Error('Streaming response body unavailable.');
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data:')) continue;
            const payloadStr = trimmed.slice(5).trim();
            if (!payloadStr) continue;

            try {
              const payload = JSON.parse(payloadStr) as {
                text?: string;
                done?: boolean;
                error?: string;
              };

              if (payload.error) {
                throw new Error(payload.error);
              }

              if (payload.text) {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId
                      ? { ...m, content: m.content + payload.text }
                      : m
                  )
                );
              }
            } catch (parseErr) {
              if (
                parseErr instanceof Error &&
                parseErr.message !== 'Unexpected end of JSON input'
              ) {
                throw parseErr;
              }
            }
          }
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const errorMessage =
          err instanceof Error
            ? err.message
            : 'Unable to reach the college desk right now.';
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content: m.content ? `${m.content}\n\n${errorMessage}` : errorMessage,
                  isError: !m.content,
                }
              : m
          )
        );
      } finally {
        setIsStreaming(false);
        abortControllerRef.current = null;
      }
    },
    [inputValue, isStreaming, messages]
  );

  return (
    <div className="relative min-h-screen bg-zinc-950 text-zinc-100 flex flex-col overflow-x-hidden">
      {/* Animated Fading Side Background of Real Dang Valley College Campus */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 right-0 z-0 w-full lg:w-[62%] overflow-hidden"
      >
        {!bgError && (
          <img
            src="/assets/aistudio/512681552_773488865210201_108195825835694805_n_d23c7afb.jpg"
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBgError(true)}
            className="h-full w-full object-cover object-center lg:object-right animate-campus-fade"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/75 to-zinc-950/20" />
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950 via-transparent to-zinc-950" />
        <div className="absolute inset-0 bg-amber-950/15 mix-blend-multiply" />
      </div>

      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-md">
        <div className="mx-auto flex h-12 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              setIsChatOpen(false);
            }}
            className="font-display text-base font-bold tracking-tight text-amber-300 whitespace-nowrap shrink-0"
          >
            Dang Valley College
          </a>

          <nav
            aria-label="College links"
            className="hidden md:flex items-center gap-6 text-[12px] font-medium text-zinc-400"
          >
            <a
              href="https://www.dangvalley.edu.np"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Website
            </a>
            <a
              href="https://www.dangvalley.edu.np/admission&aid"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Admissions
            </a>
            <a
              href="tel:+97782561664"
              className="hover:text-amber-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              082-561664
            </a>
            <a
              href="mailto:info@dangvalley.edu.np"
              className="hover:text-amber-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setIsChatOpen(true)}
            className="rounded-md bg-amber-400 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-amber-300 whitespace-nowrap shrink-0"
          >
            Open Assistant
          </button>
        </div>
      </header>

      {/* Clean Main Page — No Bottom Input or Footer */}
      <main className="relative z-10 flex flex-1 items-center">
        <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
          <div className="max-w-xl space-y-6">
            <div className="space-y-2.5">
              <div className="text-[11.5px] font-medium text-amber-400">
                Dang Valley College &amp; Secondary School · Bharatpur, Ghorahi-15 · Est. 2057 B.S.
              </div>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-zinc-50 sm:text-[30px] leading-snug [text-wrap:balance]">
                Welcome to Dang Valley. Let’s help you find your path.
              </h1>
              <p className="text-[13.5px] leading-relaxed text-zinc-300">
                Whether you’re exploring +2 Science, Management, and Education, Tribhuvan University
                BBS, SEE GPA scholarships, or daily bus routes—our campus assistant is ready to
                answer your questions in English or Nepali.
              </p>
            </div>

            {/* Big Prominent Assistant CTA Button */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setIsChatOpen(true)}
                className="group inline-flex items-center gap-3.5 rounded-xl bg-amber-400 px-7 py-4 text-sm sm:text-base font-semibold text-zinc-950 shadow-lg shadow-amber-500/15 transition-all hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 whitespace-nowrap"
              >
                <MessageSquare className="h-5 w-5 shrink-0" />
                <span>
                  {messages.length > 0 ? 'Continue Conversation' : 'Open Campus Assistant'}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>
            </div>

            {/* Compact Quick Topic Links */}
            <div className="pt-2">
              <div className="mb-2 text-[11px] font-medium text-zinc-400">
                Or jump straight into a topic
              </div>
              <div className="divide-y divide-zinc-800/80 border-y border-zinc-800/80 bg-zinc-950/45 backdrop-blur-[2px]">
                {QUICK_TOPICS.map((item) => (
                  <button
                    key={item.category}
                    type="button"
                    onClick={() => handleSendMessage(item.label)}
                    className="group flex w-full items-center justify-between gap-3 py-2.5 px-2 text-left transition-colors hover:bg-zinc-900/70"
                  >
                    <div className="min-w-0 flex-1 flex items-baseline gap-2.5">
                      <span className="w-20 shrink-0 text-[11.5px] font-semibold text-amber-400">
                        {item.category}
                      </span>
                      <span className="text-[12.5px] text-zinc-200 group-hover:text-white">
                        {item.label}
                      </span>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-zinc-500 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-amber-300" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Modal Virtual Assistant Chatbox */}
      <ChatPanel
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        messages={messages}
        inputValue={inputValue}
        onInputChange={setInputValue}
        onSendMessage={handleSendMessage}
        onStopStreaming={handleStopStreaming}
        onClearChat={handleClearChat}
        isStreaming={isStreaming}
      />
    </div>
  );
}
