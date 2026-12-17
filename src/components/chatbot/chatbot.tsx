'use client';

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { respond, type BotConfig, type Context, type Reply } from '@/lib/chatbot/engine';
import { tmxBot } from '@/lib/chatbot/tmx';

type Message = {
  id: number;
  role: 'bot' | 'user';
  text: string;
  action?: Reply['action'];
};

const COMPACT_CHAT_QUERY = '(max-width: 639px), (max-height: 500px)';

type IconName = 'chat' | 'spark' | 'reset' | 'close' | 'send' | 'arrow' | 'chevron';

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    chat: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/><path d="M8 11h8M8 14h5"/></>,
    spark: <><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3Z"/><path d="M20 2v4M18 4h4"/></>,
    reset: <><path d="M3 12a9 9 0 1 1 2.7 6.4M3 12V5m0 7h7"/></>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    send: <><path d="m12 19 0-14m-6 6 6-6 6 6"/></>,
    arrow: <path d="M7 17 17 7M7 7h10v10"/>,
    chevron: <path d="m9 18 6-6-6-6"/>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

// Business knowledge, matching, and branding remain configurable per client.
export default function Chatbot({ config = tmxBot }: { config?: BotConfig }) {
  const panelId = useId();
  const theme = config.theme ?? { primary: '#171717', primaryText: '#ffffff', accent: '#fde047', accentText: '#171717' };
  const colors = {
    '--bot-primary': theme.primary,
    '--bot-primary-text': theme.primaryText,
    '--bot-accent': theme.accent,
    '--bot-accent-text': theme.accentText,
  } as CSSProperties;
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([{ id: 0, role: 'bot', text: config.welcome }]);
  const context = useRef<Context>({});
  const nextId = useRef(1);
  const widget = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef(false);
  const transcript = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const fresh = messages.length === 1;

  useEffect(() => {
    if (open) closeButton.current?.focus({ preventScroll: true });
    else if (restoreFocus.current) {
      restoreFocus.current = false;
      trigger.current?.focus({ preventScroll: true });
    }
  }, [open]);

  // Keep the composer above the mobile keyboard and account for browser chrome.
  useEffect(() => {
    if (!open || !widget.current) return;
    const root = widget.current;
    const viewport = window.visualViewport;
    let frame = 0;
    document.documentElement.classList.add('tmx-chat-open');

    function updateViewport() {
      const log = transcript.current;
      const followBottom = log && log.scrollHeight - log.scrollTop - log.clientHeight < 48;
      if (viewport) {
        root.style.setProperty('--tmx-viewport-height', `${viewport.height}px`);
        root.style.setProperty('--tmx-viewport-width', `${viewport.width}px`);
        root.style.setProperty('--tmx-viewport-top', `${viewport.offsetTop}px`);
        root.style.setProperty('--tmx-viewport-left', `${viewport.offsetLeft}px`);
        root.toggleAttribute('data-short-viewport', viewport.height <= 380);
      }
      window.cancelAnimationFrame(frame);
      if (followBottom && log) {
        frame = window.requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; });
      }
    }
    updateViewport();
    viewport?.addEventListener('resize', updateViewport);
    viewport?.addEventListener('scroll', updateViewport);
    window.addEventListener('resize', updateViewport);
    return () => {
      viewport?.removeEventListener('resize', updateViewport);
      viewport?.removeEventListener('scroll', updateViewport);
      window.removeEventListener('resize', updateViewport);
      window.cancelAnimationFrame(frame);
      document.documentElement.classList.remove('tmx-chat-open');
      root.removeAttribute('data-short-viewport');
      for (const key of ['height', 'width', 'top', 'left']) {
        root.style.removeProperty(`--tmx-viewport-${key}`);
      }
    };
  }, [open]);

  useEffect(() => {
    if (open && transcript.current) {
      transcript.current.scrollTop = fresh ? 0 : transcript.current.scrollHeight;
    }
  }, [messages, open, fresh]);

  function send(value: string, fromSuggestion = false) {
    const text = value.trim().slice(0, 500);
    if (!text) return;
    const result = respond(config, text, context.current);
    context.current = result.context;
    const userId = nextId.current++;
    const botId = nextId.current++;
    setMessages(current => [...current,
      { id: userId, role: 'user' as const, text },
      { id: botId, role: 'bot' as const, text: result.text, action: result.action },
    ].slice(-50));
    setInput('');
    if (!fromSuggestion || !window.matchMedia(COMPACT_CHAT_QUERY).matches) {
      field.current?.focus({ preventScroll: true });
    } else {
      closeButton.current?.focus({ preventScroll: true });
    }
  }

  function close() {
    restoreFocus.current = true;
    setOpen(false);
  }

  function reset() {
    context.current = {};
    setMessages([{ id: nextId.current++, role: 'bot', text: config.welcome }]);
    setInput('');
    if (!window.matchMedia(COMPACT_CHAT_QUERY).matches) field.current?.focus({ preventScroll: true });
  }

  return (
    <div ref={widget} style={colors} className="tmx-chat-widget fixed z-[70] flex flex-col items-end gap-3 font-sans">
      {open && (
        <section id={panelId} role="dialog" aria-label={config.brand} onKeyDown={e => {
          if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
          if (e.key !== 'Tab' || !window.matchMedia(COMPACT_CHAT_QUERY).matches) return;
          const controls = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled])'));
          const first = controls[0];
          const last = controls[controls.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
        }} className="tmx-chat-panel flex min-h-0 flex-col overflow-hidden border border-black/10 bg-white text-neutral-900 shadow-[0_18px_65px_-15px_rgba(0,0,0,0.28)]">
          {/* Compact brand header */}
          <header className="tmx-chat-header flex shrink-0 items-center gap-2.5 bg-[var(--bot-primary)] px-4 py-4 text-[var(--bot-primary-text)]">
            <div className="tmx-chat-header-icon grid size-11 shrink-0 place-items-center rounded-2xl bg-[var(--bot-accent)] text-[var(--bot-accent-text)]"><Icon name="spark" size={23} /></div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-sm font-semibold tracking-tight">{config.brand}</h2>
              <p className="mt-1 flex items-center gap-1.5 text-[11px] opacity-85"><span className="size-1.5 shrink-0 rounded-full bg-[var(--bot-accent)]" aria-hidden="true" /> Automated assistant</p>
            </div>
            <div className="flex shrink-0 items-center gap-0.5">
              <button type="button" onClick={reset} aria-label="Start a new conversation" title="New conversation" className="grid size-11 place-items-center rounded-xl transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px]"><Icon name="reset" size={18} /></button>
              <button ref={closeButton} type="button" onClick={close} aria-label="Close chat" title="Close chat" className="grid size-11 place-items-center rounded-xl transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px]"><Icon name="close" size={21} /></button>
            </div>
          </header>

          <div ref={transcript} className="tmx-chat-transcript min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain bg-[#faf9f7] px-4 py-5 [scrollbar-width:thin]">
            <div role="log" aria-live="polite" aria-relevant="additions" className="flex flex-col gap-4">
              {fresh ? (
                <div className="pt-1">
                  <div className="mb-4 grid size-12 place-items-center rounded-2xl border border-neutral-200 bg-white text-neutral-900 shadow-sm"><Icon name="spark" size={25} /></div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-500">Your digital assistant</p>
                  <h3 className="mt-1.5 text-[24px] font-semibold leading-[1.15] tracking-[-0.045em] text-neutral-950">How can I help you?</h3>
                  <p className="mt-2 max-w-[32ch] text-[13px] leading-relaxed text-neutral-600">{messages[0].text}</p>
                </div>
              ) : messages.map(message => (
                <div key={message.id} className={`flex items-start gap-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {message.role === 'bot' && <div className="grid size-8 shrink-0 place-items-center rounded-xl border border-neutral-200 bg-white text-neutral-800"><Icon name="spark" size={16} /></div>}
                  <div className={`tmx-chat-bubble min-w-0 max-w-[85%] rounded-2xl px-3.5 py-3 text-sm leading-relaxed [overflow-wrap:anywhere] whitespace-pre-wrap ${message.role === 'user' ? 'rounded-tr-sm bg-[var(--bot-primary)] text-[var(--bot-primary-text)]' : 'rounded-tl-sm border border-neutral-200/90 bg-white text-neutral-800'}`}>
                    <span className="sr-only">{message.role === 'user' ? 'You: ' : 'Assistant: '}</span>{message.text}
                    {message.action && <a href={message.action.href} className="mt-3 flex min-h-11 items-center justify-between gap-2 rounded-xl bg-[var(--bot-accent)] px-3 text-xs font-semibold text-[var(--bot-accent-text)] transition hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2"><span className="min-w-0 [overflow-wrap:anywhere]">{message.action.label}</span><span className="shrink-0"><Icon name="arrow" size={15} /></span></a>}
                  </div>
                </div>
              ))}
            </div>
            {fresh && (
              <div className="mt-6">
                <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-neutral-500">Suggested questions</p>
                <div className="grid gap-2">
                  {config.suggestions.map(s => <button key={s} type="button" onClick={() => send(s, true)} className="group flex min-h-11 items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-left text-[13px] font-medium text-neutral-800 transition hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-800"><span>{s}</span><span className="shrink-0 text-neutral-500 group-hover:text-neutral-900"><Icon name="chevron" size={15} /></span></button>)}
                </div>
              </div>
            )}
          </div>

          {/* Input and privacy note */}
          <div className="tmx-chat-composer shrink-0 border-t border-neutral-200 bg-white px-3.5 pb-3 pt-3">
            <form onSubmit={e => { e.preventDefault(); send(input); }} className="flex items-center gap-2 rounded-2xl border border-neutral-200 bg-[#faf9f7] p-1.5 transition focus-within:border-neutral-500">
              <input ref={field} aria-label="Your message" maxLength={500} value={input} onChange={e => setInput(e.target.value)} placeholder="Type your question..." className="tmx-chat-input min-h-11 min-w-0 flex-1 bg-transparent pl-2.5 text-base text-neutral-900 outline-none placeholder:text-neutral-500" />
              <button type="submit" disabled={!input.trim()} aria-label="Send message" className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--bot-accent)] text-[var(--bot-accent-text)] transition hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-45"><Icon name="send" size={20} /></button>
            </form>
            <p className="tmx-chat-privacy mt-2.5 text-center text-[11px] leading-relaxed text-neutral-500">Please do not share sensitive information.</p>
          </div>
        </section>
      )}

      {/* Interactive floating launcher: no extra packages or assets. */}
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={open ? 'Close chat' : 'Open chat'}
        onClick={() => open ? close() : setOpen(true)}
        onPointerMove={event => {
          if (event.pointerType !== 'mouse') return;
          const face = event.currentTarget.querySelector<HTMLElement>('.tmx-launcher-orb');
          if (!face) return;
          const rect = face.getBoundingClientRect();
          const x = (event.clientX - rect.left - rect.width / 2) / (rect.width / 2);
          const y = (event.clientY - rect.top - rect.height / 2) / (rect.height / 2);
          event.currentTarget.style.setProperty('--tmx-eye-x', `${Math.max(-3, Math.min(3, x * 2.5))}px`);
          event.currentTarget.style.setProperty('--tmx-eye-y', `${Math.max(-3, Math.min(3, y * 2.5))}px`);
        }}
        onPointerLeave={event => {
          event.currentTarget.style.setProperty('--tmx-eye-x', '0px');
          event.currentTarget.style.setProperty('--tmx-eye-y', '0px');
        }}
        className="tmx-launcher group relative flex h-[60px] shrink-0 items-center gap-3 rounded-full border border-white/10 bg-[var(--bot-primary)] p-1.5 text-left text-[var(--bot-primary-text)] shadow-[0_8px_30px_-6px_rgba(0,0,0,0.4)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900"
      >
        {!open && (
          <span className="hidden flex-col gap-0.5 pl-3 pr-0.5 sm:flex">
            <span className="text-[10px] font-medium tracking-wide opacity-70">Need a hand?</span>
            <span className="text-sm font-semibold leading-tight tracking-tight">Explore our services</span>
          </span>
        )}
        <span className="tmx-launcher-orb relative grid size-11 shrink-0 place-items-center rounded-full bg-[var(--bot-accent)] text-[var(--bot-accent-text)]" aria-hidden="true">
          {open ? <Icon name="close" size={23} /> : (
            <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              {/* The eyes track the pointer and blink occasionally. */}
              <g className="tmx-launcher-gaze">
                <g className="tmx-launcher-eyes" fill="currentColor">
                  <rect x="9" y="10" width="5.5" height="10" rx="2.75" />
                  <rect x="21.5" y="10" width="5.5" height="10" rx="2.75" />
                </g>
                <path className="tmx-launcher-smile" d="M14 24 Q18 27.5 22 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <path className="tmx-launcher-grin" d="M13 23 Q18 31 23 23 Z" fill="currentColor" />
              </g>
            </svg>
          )}
          {!open && (
            <span className="tmx-launcher-star pointer-events-none absolute -right-1 -top-1 grid size-[17px] place-items-center rounded-full border border-[var(--bot-primary)] bg-white text-neutral-900">
              <Icon name="spark" size={11} />
            </span>
          )}
        </span>
      </button>
      <style>{`
        .tmx-chat-widget {
          right: max(24px, calc(env(safe-area-inset-right, 0px) + 8px));
          bottom: max(24px, calc(env(safe-area-inset-bottom, 0px) + 8px));
        }
        .tmx-chat-panel {
          width: min(408px, calc(100vw - 48px));
          height: 580px;
          max-height: calc(100vh - 84px - max(24px, calc(env(safe-area-inset-bottom, 0px) + 8px)) - env(safe-area-inset-top, 0px));
          max-height: calc(100dvh - 84px - max(24px, calc(env(safe-area-inset-bottom, 0px) + 8px)) - env(safe-area-inset-top, 0px));
          border-radius: 24px;
        }
        .tmx-chat-input { font-size: 16px; }
        .tmx-chat-transcript { -webkit-overflow-scrolling: touch; }
        @media (max-width: 639px), (max-height: 500px) {
          html.tmx-chat-open, html.tmx-chat-open body {
            overflow: hidden;
            overscroll-behavior: none;
          }
          .tmx-chat-widget {
            right: max(12px, calc(env(safe-area-inset-right, 0px) + 8px));
            bottom: max(16px, calc(env(safe-area-inset-bottom, 0px) + 8px));
          }
          .tmx-chat-panel {
            position: fixed;
            top: var(--tmx-viewport-top, 0px);
            left: var(--tmx-viewport-left, 0px);
            width: var(--tmx-viewport-width, 100%);
            height: var(--tmx-viewport-height, 100vh);
            height: var(--tmx-viewport-height, 100dvh);
            max-height: none;
            border: 0;
            border-radius: 0;
            box-shadow: none;
          }
          .tmx-chat-header {
            padding-top: calc(10px + env(safe-area-inset-top, 0px));
            padding-bottom: 10px;
            padding-left: max(12px, env(safe-area-inset-left, 0px));
            padding-right: max(12px, env(safe-area-inset-right, 0px));
          }
          .tmx-chat-header-icon { width: 40px; height: 40px; }
          .tmx-chat-transcript {
            padding-top: 16px;
            padding-bottom: 16px;
            padding-left: max(12px, env(safe-area-inset-left, 0px));
            padding-right: max(12px, env(safe-area-inset-right, 0px));
          }
          .tmx-chat-bubble { max-width: 88%; }
          .tmx-chat-composer {
            padding-top: 10px;
            padding-bottom: max(10px, env(safe-area-inset-bottom, 0px));
            padding-left: max(12px, env(safe-area-inset-left, 0px));
            padding-right: max(12px, env(safe-area-inset-right, 0px));
          }
          .tmx-chat-privacy { margin-top: 6px; }
          .tmx-launcher { width: 56px; height: 56px; justify-content: center; }
          .tmx-launcher > span:first-child:not(.tmx-launcher-orb),
          .tmx-launcher[aria-expanded="true"] { display: none; }
        }
        /* Keep the header and composer compact when the keyboard is open or the
           device is in landscape, without reducing input touch target sizes. */
        @media (max-width: 639px), (max-height: 500px) {
          .tmx-chat-widget[data-short-viewport] .tmx-chat-privacy { display: none; }
          .tmx-chat-widget[data-short-viewport] .tmx-chat-header { padding-top: max(4px, env(safe-area-inset-top, 0px)); padding-bottom: 4px; }
          .tmx-chat-widget[data-short-viewport] .tmx-chat-composer { padding-top: 6px; }
        }
        @media (max-height: 380px) {
          .tmx-chat-privacy { display: none; }
          .tmx-chat-header { padding-top: max(4px, env(safe-area-inset-top, 0px)); padding-bottom: 4px; }
          .tmx-chat-composer { padding-top: 6px; }
        }
        .tmx-launcher {
          --tmx-eye-x: 0px;
          --tmx-eye-y: 0px;
          transition: transform 220ms cubic-bezier(.2,.8,.2,1), box-shadow 220ms ease;
        }
        .tmx-launcher-orb { transition: transform 300ms cubic-bezier(.2,1.6,.5,1); }
        .tmx-launcher-gaze { transform: translate(var(--tmx-eye-x), var(--tmx-eye-y)); transition: transform 140ms ease-out; }
        .tmx-launcher-eyes { transform-box: fill-box; transform-origin: center; animation: tmx-launcher-blink 6s infinite; }
        .tmx-launcher-grin { opacity: 0; transition: opacity 180ms ease; }
        .tmx-launcher-smile { transition: opacity 180ms ease; }
        .tmx-launcher-star { transition: transform 300ms cubic-bezier(.2,1.5,.5,1); }
        .tmx-launcher[aria-expanded="false"] .tmx-launcher-orb::before {
          content: ''; position: absolute; inset: -4px; border: 1px solid var(--bot-accent); border-radius: 50%;
          opacity: 0; pointer-events: none; animation: tmx-launcher-ring 1.2s ease-out 1s 2;
        }
        @keyframes tmx-launcher-blink {
          0%, 43%, 48%, 89%, 94%, 100% { transform: scaleY(1); }
          45%, 91% { transform: scaleY(.12); }
        }
        @keyframes tmx-launcher-ring {
          0% { transform: scale(.92); opacity: .65; }
          100% { transform: scale(1.22); opacity: 0; }
        }
        @media (hover: hover) and (pointer: fine) {
          .tmx-launcher:hover { transform: translateY(-3px); box-shadow: 0 12px 36px -8px rgba(0,0,0,.48); }
          .tmx-launcher:hover .tmx-launcher-orb { transform: rotate(-7deg) scale(1.04); }
          .tmx-launcher:hover .tmx-launcher-star { transform: rotate(35deg) scale(1.15); }
          .tmx-launcher:hover .tmx-launcher-grin { opacity: 1; }
          .tmx-launcher:hover .tmx-launcher-smile { opacity: 0; }
        }
        .tmx-launcher:active { transform: scale(.96); }
        @media (prefers-reduced-motion: reduce) {
          .tmx-launcher, .tmx-launcher * { animation: none !important; transition: none !important; transform: none !important; }
          .tmx-launcher-orb::before { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
