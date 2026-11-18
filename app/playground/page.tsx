import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import type { Metadata } from 'next';
import { PlaygroundWidget } from '@/components/demo';
import { playgroundEnabled, publicDemoKey } from '@/server/env';
import './playground.css';

export const metadata: Metadata = {
  title: 'InstaFeed Playground',
  description: 'Try InstaFeed, the visual feedback widget, in a sample support dashboard.',
  robots: { index: false, follow: false },
};

// The sample dashboard is for development and previews; production hides it unless ENABLE_PLAYGROUND=true.
export default async function Playground() {
  await connection();
  if (!playgroundEnabled()) notFound();
  const demoKey = publicDemoKey();
  return (
    <>
      <PlaygroundWidget demoKey={demoKey} />
      <main className="playground">
      <header className="topbar"><a className="brand" href="/" aria-label="InstaFeed home"><img className="brand-icon" src="/brandmark.svg" alt="" /><span className="wordmark"><span>Insta</span><strong>Feed</strong></span><span className="separator">/</span> Playground</a><span className="preview-pill"><i></i> PRIVATE PREVIEW</span></header>
      <section className="intro"><span className="kicker">TRY THE WIDGET</span><h1>See feedback in context.</h1><p>This sample support dashboard is here so you can try the feedback button the way a tester would. Hover over or tap the purple thumb in the bottom right, then choose thumbs up or down.</p></section>
      <section className="workspace" aria-label="Sample support dashboard">
        <aside className="sidebar"><div className="side-brand">N<span>•</span></div><div className="side-item selected">▦ <span>Overview</span></div><div className="side-item">◷ <span>Inbox</span><b>4</b></div><div className="side-item">♧ <span>Customers</span></div><div className="side-item">▤ <span>Reports</span></div><div className="side-profile"><span className="profile-pic">S</span><span>Sean Shadmand<small>Workspace admin</small></span><span className="dots">•••</span></div></aside>
        <div className="main-panel"><div className="toolbar"><span>Northstar Support <span className="crumb">/ Overview</span></span><button className="help">⌕　Search</button></div><div className="page-content"><div className="welcome"><div><span className="date-label">MONDAY, NOVEMBER 10</span><h2>Good morning, Sean <span>✦</span></h2><p>Here’s the latest from your support team.</p></div><button className="range">Last 7 days　⌄</button></div>
          <div className="metrics"><article><span>OPEN CONVERSATIONS</span><strong>24</strong><small className="up">↑ 12% <em>vs last week</em></small></article><article><span>AVG. FIRST RESPONSE</span><strong>3m 42s</strong><small className="down">↓ 8% <em>vs last week</em></small></article><article><span>CUSTOMER RATING</span><strong>96.8%</strong><small className="up">↑ 2.4% <em>vs last week</em></small></article></div>
          <div className="columns"><article className="activity"><div className="section-heading"><div><strong>Recent conversations</strong><small>Latest activity from your inbox</small></div><a href="#inbox">View inbox →</a></div><div className="conversation"><span className="customer c1">JL</span><div><b>Jordan Lee</b><p>Can you help me update my billing details?</p></div><time>2 min ago</time></div><div className="conversation"><span className="customer c2">MP</span><div><b>Morgan Patel</b><p>The new dashboard is looking great!</p></div><time>18 min ago</time></div><div className="conversation"><span className="customer c3">AR</span><div><b>Alex Rivera</b><p>I’m having trouble inviting my team.</p></div><time>41 min ago</time></div><div className="conversation"><span className="customer c4">SK</span><div><b>Sam Kim</b><p>Where can I export my monthly report?</p></div><time>1 hr ago</time></div></article>
            <article className="chart-card"><div className="section-heading"><div><strong>Conversation volume</strong><small>This week</small></div><span className="chart-menu">•••</span></div><div className="chart-value">184 <small>conversations</small></div><div className="chart"><div className="y-labels"><span>60</span><span>40</span><span>20</span><span>0</span></div><div className="plot"><div className="gridline"></div><div className="gridline"></div><div className="gridline"></div><svg viewBox="0 0 360 130" preserveAspectRatio="none" aria-label="Conversation volume trending upward"><defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7668f5" stopOpacity=".2"/><stop offset="1" stopColor="#7668f5" stopOpacity="0"/></linearGradient></defs><path d="M0 98 C35 82 37 95 70 70 S105 82 140 58 S177 65 210 43 S245 56 280 30 S325 46 360 12 V130 H0Z" fill="url(#fill)"/><path d="M0 98 C35 82 37 95 70 70 S105 82 140 58 S177 65 210 43 S245 56 280 30 S325 46 360 12" fill="none" stroke="#7668f5" strokeWidth="2.5" vectorEffect="non-scaling-stroke"/></svg><div className="x-labels"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div></div></div></article></div>
        </div></div>
      </section>
      <footer><span className="foot-dot"></span> Test feedback is saved to this Preview deployment’s database.</footer>
    {!demoKey && <p className="demo-setup"><a href="/review">Open your workspace</a> to create a project and configure the demo widget.</p>}</main>
    </>
  );
}
