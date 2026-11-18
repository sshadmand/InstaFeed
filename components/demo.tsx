'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

type FeedbackWidget = { open(): void; destroy(): void };
const DemoContext = createContext<{ enabled: boolean; open: () => void }>({ enabled: false, open: () => window.location.assign('/review') });

/** Mounts the real InstaFeed widget on the homepage. The SDK (and html2canvas) load only after the page is interactive. */
export function DemoProvider({ demoKey, children }: { demoKey?: string; children: ReactNode }) {
  const widget = useRef<FeedbackWidget | null>(null);
  const wantsOpen = useRef(false);
  useEffect(() => {
    if (!demoKey) return;
    let cancelled = false;
    void import('@/src/index').then(({ createFeedbackFab }) => {
      if (cancelled) return;
      widget.current = createFeedbackFab({
        projectKey: demoKey, endpoint: window.location.origin, appName: 'InstaFeed demo',
        onError: (error) => console.error('InstaFeed:', error),
      });
      if (wantsOpen.current) { wantsOpen.current = false; widget.current.open(); }
    });
    return () => { cancelled = true; widget.current?.destroy(); widget.current = null; };
  }, [demoKey]);
  const open = useCallback(() => {
    if (!demoKey) { window.location.assign('/review'); return; }
    if (widget.current) widget.current.open(); else wantsOpen.current = true;
  }, [demoKey]);
  return <DemoContext.Provider value={{ enabled: Boolean(demoKey), open }}>{children}</DemoContext.Provider>;
}

export function TryDemo({ children, fallback, className }: { children: ReactNode; fallback: ReactNode; className?: string }) {
  const demo = useContext(DemoContext);
  return <button className={className} onClick={demo.open}>{demo.enabled ? children : fallback}</button>;
}

export function CopyButton({ text, label, copiedLabel, status, ariaLabel }: { text: string; label: string; copiedLabel: string; status: string; ariaLabel: string }) {
  const [message, setMessage] = useState(''); const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard API is unavailable on insecure origins; fall back to a temporary textarea.
      const fallback = document.createElement('textarea');
      fallback.value = text; fallback.style.cssText = 'position:fixed;left:-9999px';
      document.body.append(fallback); fallback.select();
      const ok = document.execCommand('copy'); fallback.remove();
      if (!ok) { setMessage('Could not copy. Select the text and copy it manually.'); return; }
    }
    setCopied(true); setMessage(status);
    window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setCopied(false), 2200);
  }
  return (
    <>
      <button className="copy-button" onClick={copy} aria-label={ariaLabel}>{copied ? copiedLabel : label}</button>
      <span className="copy-status" aria-live="polite">{message}</span>
    </>
  );
}

/** Mounts the widget on the sample dashboard (development and previews). */
export function PlaygroundWidget({ demoKey }: { demoKey?: string }) {
  useEffect(() => {
    if (!demoKey) return;
    let cancelled = false; let widget: FeedbackWidget | undefined;
    void import('@/src/index').then(({ createFeedbackFab }) => {
      if (cancelled) return;
      widget = createFeedbackFab({
        projectKey: demoKey, endpoint: window.location.origin, appName: 'Northstar Support Playground',
        onSubmitted: () => console.info('Playground feedback saved.'),
        onError: (error) => console.error('Feedback Fab:', error),
      });
    });
    return () => { cancelled = true; widget?.destroy(); };
  }, [demoKey]);
  return null;
}
