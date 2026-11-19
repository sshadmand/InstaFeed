'use client';

import { useEffect } from 'react';

/**
 * The workspace shell. Interactive content is rendered into #auth and #workspace by `mountReview`
 * (escaped string templates), which is kept as one self-contained module.
 */
export function ReviewApp({ signedIn }: { signedIn: boolean }) {
  useEffect(() => {
    let cleanup: (() => void) | undefined; let cancelled = false;
    void import('@/app/review/review-client').then(({ mountReview }) => { if (!cancelled) cleanup = mountReview(signedIn); });
    return () => { cancelled = true; cleanup?.(); };
  }, [signedIn]);
  return (
    <>
      <main className="inbox">
        <header><a className="brand" href="/"><img src="/brandmark.svg" alt="" width="30" /> InstaFeed</a><div id="account"></div></header>
        <div id="status" role="status" aria-live="polite">{signedIn ? 'Loading…' : ''}</div>
        <section id="auth"></section><section id="workspace" hidden></section>
      </main>
      <dialog id="secret"><h2 id="secret-title"></h2><p id="secret-description"></p><textarea id="secret-value" readOnly rows={5} aria-label="Save this value"></textarea><div className="actions"><button id="copy-secret">Copy</button><button id="close-secret" className="secondary">I saved it</button></div></dialog>
    </>
  );
}
