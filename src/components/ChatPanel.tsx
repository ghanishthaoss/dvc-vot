import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  Check,
  Copy,
  GraduationCap,
  RotateCcw,
  Square,
  X,
} from 'lucide-react';
import { MarkdownRenderer } from './MarkdownRenderer';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isError?: boolean;
}

interface ChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  inputValue: string;
  onInputChange: (val: string) => void;
  onSendMessage: (text?: string) => void;
  onStopStreaming: () => void;
  onClearChat: () => void;
  isStreaming: boolean;
}

const MODAL_STARTERS = [
  'Which +2 streams and bachelor’s programs are offered at Dang Valley?',
  'What scholarship can I get with my SEE GPA?',
  'When is the entrance exam and what documents do I need?',
  'Tell me about Morning/Day shifts, bus routes, and labs.',
];

export const ChatPanel: React.FC<ChatPanelProps> = ({
  isOpen,
  onClose,
  messages,
  inputValue,
  onInputChange,
  onSendMessage,
  onStopStreaming,
  onClearChat,
  isStreaming,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    const focusTimer = setTimeout(() => textareaRef.current?.focus(), 60);
    return () => {
      window.removeEventListener('keydown', handleEsc);
      clearTimeout(focusTimer);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isStreaming, isOpen]);

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.min(ta.scrollHeight, 128)}px`;
  }, [inputValue]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isStreaming && inputValue.trim()) {
        onSendMessage();
      }
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Dang Valley Campus Assistant"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-[min(84vh,680px)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-amber-400/25 bg-zinc-950 shadow-2xl shadow-black/80">
        {/* Chatbox Header */}
        <div className="flex items-center justify-between gap-3 border-b border-zinc-800 bg-zinc-900/90 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-400 text-zinc-950">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="font-display text-sm font-semibold text-zinc-50 truncate">
                Dang Valley Campus Assistant
              </div>
              <div className="text-[11px] text-zinc-400 truncate">
                Ask in English or Nepali · Ghorahi-15, Dang
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={onClearChat}
                disabled={isStreaming}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 transition-colors hover:border-amber-400/40 hover:text-amber-300 disabled:opacity-50 whitespace-nowrap"
              >
                <RotateCcw className="h-3 w-3" />
                <span>New Chat</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close assistant"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-800 bg-zinc-950 text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Conversation Body */}
        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto px-4 py-5 sm:px-5 space-y-5">
          {messages.length === 0 ? (
            <div className="space-y-4 py-2">
              <div className="rounded-xl border border-zinc-800/90 bg-zinc-900/60 p-4">
                <p className="text-[13.5px] leading-relaxed text-zinc-200">
                  Namaste! Welcome to the <strong className="font-semibold text-amber-300">Dang Valley College</strong> helpdesk. Ask me anything about our +2 Science, Management, and Education streams, Tribhuvan University BBS, SEE GPA scholarships, entrance exams, or campus facilities.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-zinc-400 px-1">
                  Quick questions
                </div>
                <div className="divide-y divide-zinc-800/80 rounded-xl border border-zinc-800/80 bg-zinc-900/40">
                  {MODAL_STARTERS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => onSendMessage(q)}
                      className="group flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-[13px] text-zinc-300 transition-colors hover:bg-zinc-900 hover:text-amber-200"
                    >
                      <span>{q}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-zinc-500 group-hover:translate-x-0.5 group-hover:text-amber-300 transition-transform" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              const isLastAssistantStreaming =
                !isUser && isStreaming && idx === messages.length - 1;

              if (isUser) {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[82%] rounded-xl border border-amber-400/25 bg-zinc-900 px-3.5 py-2.5">
                      <p className="whitespace-pre-wrap text-[13.5px] leading-relaxed text-zinc-100">
                        {msg.content}
                      </p>
                      <div className="mt-1 text-right text-[10.5px] text-zinc-500 tabular-nums">
                        {msg.timestamp}
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <article
                  key={msg.id}
                  className="flex items-start gap-3 border-b border-zinc-800/70 pb-4 last:border-b-0"
                >
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-amber-400/30 bg-amber-400/15 text-amber-300">
                    <GraduationCap className="h-3.5 w-3.5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="font-semibold text-zinc-200">
                          Dang Valley Desk
                        </span>
                        <span aria-hidden="true" className="text-zinc-600">
                          ·
                        </span>
                        <span className="text-zinc-500 tabular-nums">{msg.timestamp}</span>
                        {isLastAssistantStreaming && (
                          <>
                            <span aria-hidden="true" className="text-zinc-600">
                              ·
                            </span>
                            <span className="font-medium text-amber-300">Typing</span>
                          </>
                        )}
                      </div>

                      {!isLastAssistantStreaming && msg.content && !msg.isError && (
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 transition-colors hover:bg-zinc-900 hover:text-amber-300 whitespace-nowrap shrink-0"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="h-3 w-3 text-amber-300" />
                              <span className="text-amber-300">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {msg.isError ? (
                      <div className="rounded-lg border border-red-500/30 bg-red-950/40 px-3 py-2 text-xs text-red-200">
                        <span className="font-semibold text-red-100">Unable to reply: </span>
                        {msg.content}
                      </div>
                    ) : msg.content ? (
                      <MarkdownRenderer content={msg.content} />
                    ) : (
                      <div className="py-1 text-xs text-zinc-400">
                        Checking Dang Valley details for you…
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Input Inside Opened Chatbox Window */}
        <div className="border-t border-zinc-800 bg-zinc-900/75 p-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!isStreaming && inputValue.trim()) {
                onSendMessage();
              }
            }}
            className="flex items-end gap-2 rounded-lg border border-zinc-800 bg-zinc-950 p-1.5 focus-within:border-amber-400/60 focus-within:ring-2 focus-within:ring-amber-400/15"
          >
            <textarea
              ref={textareaRef}
              rows={1}
              value={inputValue}
              onChange={(e) => onInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your question here..."
              className="max-h-32 min-h-[36px] flex-1 resize-none bg-transparent px-2.5 py-1.5 text-[13px] text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
            />
            {isStreaming ? (
              <button
                type="button"
                onClick={onStopStreaming}
                aria-label="Stop response"
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-800 px-3 text-xs font-medium text-zinc-100 transition-colors hover:bg-zinc-700 whitespace-nowrap"
              >
                <Square className="h-3 w-3 fill-current text-amber-400" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={!inputValue.trim()}
                aria-label="Send message"
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md bg-amber-400 px-3.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 whitespace-nowrap"
              >
                <span>Send</span>
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
