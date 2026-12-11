import { LocalizedText, localizedText, useLanguage } from "./i18n";
import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'motion/react';
import { ArrowUpRight, Check, FileText, Eye, Play, Users, Heart, MessageCircle, Share2, Bookmark, Repeat2 } from 'lucide-react';
import { useMotionPreference } from './motion-preferences';
import analytics from './data/analytics.json';
import './content-distribution.css';

const icons = { 'Reel views': Play, 'Video Views': Play, Viewers: Users, Reels: Play, Shares: Share2, Saves: Bookmark, Likes: Heart, Comments: MessageCircle, Reposts: Repeat2, 'Profile Views': Eye };
const instagramSummary = analytics.instagram['90'];
// Separate from the historical, PDF-backed Edits reports.
const instagramMilestone = { views: 1100000, observedOn: '2026-12-10' };
const countryFlags = { Argentina: '🇦🇷', 'United States': '🇺🇸', India: '🇮🇳', Chile: '🇨🇱', Mexico: '🇲🇽' };
const profiles = { instagram: 'https://www.instagram.com/builtbyhikari.ai/', tiktok: 'https://www.tiktok.com/@builtbyhikari.ai' };
const format = (n, locale) => n >= 10000 ? `${(n / 1000).toFixed(n % 1000 ? 1 : 0)}K` : n >= 1000 ? `${(n / 1000).toFixed(1)}K` : Math.round(n).toLocaleString(locale);
const date = (s, locale) => new Date(`${s}T12:00:00`).toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' });
function PlatformIcon({ platform, size = 24 }) {
  const gradientId = useId();
  if (platform === 'instagram') return <svg width={size} height={size} viewBox="0 0 24 24" className="cd-instagram" aria-hidden="true"><defs><linearGradient id={gradientId} x1="0" y1="1" x2="1" y2="0"><stop stopColor="#ffcb52" /><stop offset=".35" stopColor="#f64c48" /><stop offset=".7" stopColor="#c42bba" /><stop offset="1" stopColor="#6755d9" /></linearGradient></defs><rect width="24" height="24" rx="6" fill={`url(#${gradientId})`} /><rect x="4.7" y="4.7" width="14.6" height="14.6" rx="4.4" fill="none" stroke="white" strokeWidth="1.8" /><circle cx="12" cy="12" r="3.5" fill="none" stroke="white" strokeWidth="1.8" /><circle cx="17" cy="7" r="1.1" fill="white" /></svg>;
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.7 1h-4v14.8a3.2 3.2 0 1 1-2.8-3.2V8.5a7.3 7.3 0 1 0 6.8 7.3V8.1a10 10 0 0 0 5.3 1.6V5.6A5.5 5.5 0 0 1 16.7 1Z" /></svg>;
}
function Count({ value, visible, locale }) {
  const reduced = useMotionPreference();
  const node = useRef(null), current = useRef(0);
  useEffect(() => {
    if (!visible) return;
    const from = current.current;
    let frame;
    const start = performance.now();
    const tick = now => {
      const t = reduced ? 1 : Math.min((now - start) / 950, 1);
      current.current = from + (value - from) * (1 - (1 - t) ** 3);
      if (node.current) node.current.textContent = format(current.current, locale);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, visible, reduced, locale]);
  return <strong aria-label={value.toLocaleString(locale)}><span ref={node} aria-hidden="true">{reduced ? format(value, locale) : '0'}</span></strong>;
}
function Proof({ href, children, download }) {
  return <a href={href} className="cd-proof" target={download ? undefined : '_blank'} rel="noopener noreferrer" download={download}><FileText size={16} /><LocalizedText>{children}</LocalizedText><ArrowUpRight size={15} /></a>;
}
function Distribution({ title, rows, note }) {
  return <div className="cd-distribution"><h4><LocalizedText>{title}</LocalizedText></h4>{rows.map(([label, value]) => <div key={label} className={label === 'United States' ? 'cd-us' : ''}><div className="cd-bar-label"><span className="cd-country-name">{countryFlags[label] && <span className="cd-country-flag" aria-hidden="true">{countryFlags[label]}</span>}{label}</span><span>{value.toFixed(1)}%</span></div><div className="cd-track"><span style={{ width: `${value}%` }} /></div></div>)}{note && <p className="cd-hand"><LocalizedText>{note}</LocalizedText></p>}</div>;
}
function DailyChart({ series, reduced, locale }) {
  const [selected, setSelected] = useState(null);
  const peak = series.reduce((a, b) => b.views > a.views ? b : a);
  const active = selected === null ? peak : series[selected];
  return <div className="cd-chart"><div className="cd-card-title"><h3><LocalizedText>Views over time</LocalizedText></h3><span><LocalizedText>Daily video views</LocalizedText></span></div><div className="cd-chart-detail" aria-live="polite"><span>{date(active.date, locale)}</span><strong>{active.views.toLocaleString(locale)} <LocalizedText>views</LocalizedText></strong><small>{active.likes.toLocaleString(locale)} <LocalizedText>likes</LocalizedText> · {active.shares.toLocaleString(locale)} <LocalizedText>shares</LocalizedText></small></div><div className="cd-plot" role="group" aria-label={localizedText(`60 daily observations. Peak: ${date(peak.date, locale)}, ${peak.views} video views. Use arrow keys to explore.`)} onMouseLeave={() => setSelected(null)}>{series.map((point, i) => <button key={point.date} tabIndex={i === (selected ?? series.indexOf(peak)) ? 0 : -1} aria-label={localizedText(`${date(point.date, locale)}: ${point.views.toLocaleString(locale)} views, ${point.likes.toLocaleString(locale)} likes, ${point.shares.toLocaleString(locale)} shares`)} onFocus={() => setSelected(i)} onMouseEnter={() => setSelected(i)} onClick={() => setSelected(i)} onKeyDown={event => { if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return; event.preventDefault(); const next = Math.max(0, Math.min(series.length - 1, i + (event.key === 'ArrowRight' ? 1 : -1))); setSelected(next); event.currentTarget.parentElement.children[next].focus(); }} className={point === active ? 'selected' : ''}><motion.span initial={reduced ? false : { scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: reduced ? 0 : .45, delay: reduced ? 0 : i * .004 }} style={{ height: `${Math.max(point.views / peak.views * 100, 1)}%` }} /></button>)}</div><label className="cd-chart-scrubber"><span><LocalizedText>Explore daily views</LocalizedText></span><input type="range" min="0" max={series.length - 1} value={selected ?? series.indexOf(peak)} onChange={event => setSelected(Number(event.target.value))} aria-label={localizedText("Explore daily TikTok views")} aria-valuetext={`${date(active.date, locale)}: ${active.views.toLocaleString(locale)} ${localizedText('views')}`} /></label><div className="cd-axis">{[0, 19, 38, series.length - 1].map(i => <span key={i}>{new Date(`${series[i].date}T12:00:00`).toLocaleDateString(locale, { month: 'short', day: 'numeric' })}</span>)}</div><p className="cd-hand cd-spike">↖ {new Date(`${peak.date}T12:00:00`).toLocaleDateString(locale, { month: 'long', day: 'numeric' })}. <LocalizedText>This one took off.</LocalizedText></p></div>;
}
export default function ContentDistribution() {
  const { locale } = useLanguage();
  const [platform, setPlatform] = useState('instagram');
  const [ranges, setRanges] = useState({ instagram: '90', tiktok: '60' });
  const [audience, setAudience] = useState('countries');
  const [showFullAudience, setShowFullAudience] = useState(false);
  const reduced = useMotionPreference();
  const ref = useRef(null);
  const visible = useInView(ref, { once: true, amount: .15 });
  const range = ranges[platform], data = analytics[platform][range];
  const demo = data.demographics;
  const audienceProof = instagramSummary.demographics;
  const metrics = Object.entries(data.metrics);
  const majorLabels = platform === 'instagram'
    ? ['Reel views', 'Viewers', 'Shares', 'Saves']
    : ['Video Views', 'Profile Views', 'Shares', 'Likes'];
  const majorMetrics = majorLabels.map(label => metrics.find(([name]) => name === label)).filter(Boolean);
  const secondaryMetrics = metrics.filter(([label]) => !majorLabels.includes(label));
  return <section className="content-distribution light" id="content" aria-labelledby="cd-heading">
    <div className="wrap"><div className="cd-topline"><span><LocalizedText>FROM PRODUCT TO PEOPLE</LocalizedText></span><span><LocalizedText>BUILD → TEST → EXPLAIN → DISTRIBUTE</LocalizedText></span></div>
    <div className="cd-layout"><motion.div className="cd-editorial" initial={reduced ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
      <p className="cd-eyebrow"><LocalizedText>CONTENT + DISTRIBUTION</LocalizedText></p><h2 id="cd-heading"><LocalizedText>I TURN PRODUCTS</LocalizedText><br /><LocalizedText>INTO CONTENT</LocalizedText><br /><mark><LocalizedText>PEOPLE WATCH.</LocalizedText></mark></h2>
      <p className="cd-intro"><LocalizedText>I don’t just talk about products. I use them, test them, find the interesting part, and turn the experience into short-form content people actually want to watch.</LocalizedText></p>
      <ul>{['AI product testing', 'Startup UGC + product demos', 'English + Spanish content'].map(text => <li key={text}><span><Check size={15} /></span><LocalizedText>{text}</LocalizedText></li>)}</ul>
      <p className="cd-mobile-note cd-hand"><LocalizedText>Real numbers from</LocalizedText><br /><LocalizedText>my actual accounts. ↙</LocalizedText></p><div className="cd-product-note"><span className="cd-hand"><LocalizedText>If the product is good,</LocalizedText><br /><LocalizedText>I find the story.</LocalizedText></span><svg width="80" height="55" viewBox="0 0 80 55" fill="none" aria-hidden="true"><path d="M4 9c4 33 45 40 68 12m-18 2 20-5-3 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></div>
      <a className="cd-content-link" href={profiles[platform]} target="_blank" rel="noopener noreferrer"><PlatformIcon platform={platform} size={18} /> <LocalizedText>Watch my content</LocalizedText> <ArrowUpRight size={16} /></a>
    </motion.div>
    <div className="cd-dashboard"><div className="cd-toolbar"><div className="cd-platforms" role="group" aria-label={localizedText("Analytics platform")}>{['instagram', 'tiktok'].map(p => <button key={p} aria-pressed={p === platform} onClick={() => setPlatform(p)}><PlatformIcon platform={p} /><span>{p === 'instagram' ? 'Instagram' : 'TikTok'}</span></button>)}</div><span className="cd-hand cd-toggle-note"><LocalizedText>two platforms. real receipts. ↙</LocalizedText></span></div>
    {platform === 'instagram' && <div className="cd-current">
      <span className="cd-current-icon"><Eye size={21} aria-hidden="true" /></span>
      <strong>{new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(instagramMilestone.views)}</strong>
      <div><span><LocalizedText>30-day Instagram views</LocalizedText></span><small><LocalizedText>Latest snapshot</LocalizedText> · {date(instagramMilestone.observedOn, locale)}</small></div>
    </div>}
    <p className="cd-report-label"><LocalizedText>{platform === 'instagram' ? 'Historical Instagram reports' : 'TikTok analytics report'}</LocalizedText></p>
    <div className="cd-report-panel" ref={ref}><div className="cd-account"><div className="cd-account-name"><span className="cd-avatar"><PlatformIcon platform={platform} size={27} /></span><div><strong><LocalizedText>@builtbyhikari.ai</LocalizedText></strong><small>{platform === 'instagram' ? 'Instagram · Exported from Edits' : 'TikTok · Exported analytics'}</small></div></div><div className="cd-range" role="group" aria-label={localizedText("Reporting window")}>{Object.keys(analytics[platform]).map(r => <button key={r} aria-pressed={r === range} onClick={() => setRanges(old => ({ ...old, [platform]: r }))}>{r}D</button>)}</div></div>
    <div className="cd-period" aria-live="polite"><span>{date(data.startDate, locale)} – {date(data.endDate, locale)}</span><span>{data.days}-day report{platform === 'instagram' ? ` · ${data.followers} followers` : ''}</span></div>
    <div className="cd-metrics cd-desktop-metrics" aria-label={localizedText("Key account metrics")}>{majorMetrics.map(([label, value], index) => { const Icon = icons[label] || Eye; return <div className={`cd-metric ${index === 0 ? 'cd-major' : 'cd-key-metric'}`} title={`${label}: ${value.toLocaleString(locale)}${data.rounded.includes(label) ? ' (rounded in source)' : ''}`} key={label}><Icon size={18} /><Count value={value} visible={visible} /><span><LocalizedText>{label}</LocalizedText></span></div>; })}</div>
    <div className="cd-metrics cd-mobile-metrics" aria-label={localizedText("Account metrics")}>{metrics.map(([label, value], index) => { const Icon = icons[label] || Eye; return <div className={`cd-metric ${index === 0 ? 'cd-major' : ''}`} title={`${label}: ${value.toLocaleString(locale)}${data.rounded.includes(label) ? ' (rounded in source)' : ''}`} key={label}><Icon size={19} /><Count value={value} visible={visible} /><span><LocalizedText>{label}</LocalizedText></span></div>; })}</div>
    {secondaryMetrics.length > 0 && <div className="cd-secondary-metrics" aria-label={localizedText("Additional account metrics")}>{secondaryMetrics.map(([label, value]) => { const Icon = icons[label] || Eye; return <span className="cd-secondary-stat" key={label}><Icon size={14} /><span><LocalizedText>{label}</LocalizedText></span><strong title={`${label}: ${value.toLocaleString(locale)}${data.rounded.includes(label) ? ' (rounded in source)' : ''}`}>{format(value, locale)}</strong></span>; })}</div>}
    <AnimatePresence mode="wait"><motion.div key={`${platform}-${range}`} initial={reduced ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: reduced ? 0 : .2 }}>
    {data.timeSeries ? <DailyChart series={data.timeSeries} reduced={reduced} locale={locale} /> : <div className="cd-engagement cd-mobile-engagement"><div><h3><LocalizedText>What people did next</LocalizedText></h3><p><LocalizedText>Shares, saves, comments &amp; reposts</LocalizedText></p></div><div className="cd-engagement-bars">{['Shares', 'Saves', 'Comments', 'Reposts'].map(label => <div key={label}><span><LocalizedText>{label}</LocalizedText></span><div className="cd-track"><span style={{ width: `${data.metrics[label] / Math.max(...['Shares', 'Saves', 'Comments', 'Reposts'].map(k => data.metrics[k])) * 100}%` }} /></div><strong>{format(data.metrics[label], locale)}</strong></div>)}</div></div>}
    {demo && <div className="cd-audience"><div className="cd-card-title"><h3><LocalizedText>Who’s following along</LocalizedText></h3><span>Follower demographics · {data.days}D</span></div><div className="cd-audience-grid"><div className="cd-gender"><h4><LocalizedText>Gender</LocalizedText></h4><div className="cd-donut" style={{ background: `conic-gradient(#4c9ce8 0 ${demo.gender[0][1]}%, #f08bb8 ${demo.gender[0][1]}% 100%)` }} role="img" aria-label={demo.gender.map(([label, value]) => `${value} percent ${label}`).join(', ')}><span><LocalizedText>{data.followers}</LocalizedText><small><LocalizedText>followers</LocalizedText></small></span></div>{demo.gender.map(([label, n]) => <p key={label}><i className={label === 'Women' ? 'light' : ''} /><strong>{n}%</strong> {label}</p>)}</div><div><div className="cd-audience-tabs" role="group" aria-label="Audience breakdown">{['countries', 'age', 'cities'].map(a => <button key={a} aria-pressed={audience === a} onClick={() => setAudience(a)}>{a === 'age' ? 'Age' : `Top ${a}`}</button>)}</div><Distribution title={audience === 'age' ? 'Age range' : `Top ${audience}`} rows={demo[audience]} note={audience === 'countries' ? 'U.S. is my #2 audience. ↗' : undefined} /></div></div></div>}
    <p className="cd-data-note">{platform === 'instagram' ? 'K values are rounded as shown in the PDF. Insights aggregate Reels and posts unless stated. No daily series was supplied.' : 'Exact daily totals from Overview.csv. Viewer exports use a different window and contain a missing value; no unique-audience total is claimed.'}</p>
    <div className="cd-proofs"><Proof href={data.source} download={platform === 'tiktok'}>{platform === 'instagram' ? `View ${range}-day report` : 'Download TikTok data'}</Proof>{data.viewerSource && <Proof href={data.viewerSource} download><LocalizedText>Viewer export</LocalizedText></Proof>}<span className="cd-hand"><LocalizedText>yes, you can check it. ↖</LocalizedText></span></div>
    </motion.div></AnimatePresence></div></div></div>
    <section className="cd-audience-proof" aria-labelledby="cd-audience-proof-title"><div className="cd-audience-proof-heading"><div><span className="cd-audience-kicker"><LocalizedText>INSTAGRAM · 90-DAY AUDIENCE</LocalizedText></span><h3 id="cd-audience-proof-title"><LocalizedText>Who’s watching?</LocalizedText></h3></div><span className="cd-us-proof"><strong>18.6%</strong><span><LocalizedText>United States</LocalizedText><br /><b><LocalizedText>#2 country</LocalizedText></b></span></span></div><div className="cd-audience-highlights"><div><span><LocalizedText>Gender split</LocalizedText></span><strong><i className="cd-men-dot" />{audienceProof.gender[0][1]}% men <i className="cd-women-dot" />{audienceProof.gender[1][1]}% women</strong></div><div><span><LocalizedText>Largest age group</LocalizedText></span><strong>{audienceProof.age.reduce((best, row) => row[1] > best[1] ? row : best)[0]} <b>{audienceProof.age.reduce((best, row) => row[1] > best[1] ? row : best)[1]}%</b></strong></div><button className="cd-audience-toggle" aria-expanded={showFullAudience} aria-controls="cd-full-audience" onClick={() => setShowFullAudience(open => !open)}>{showFullAudience ? 'Hide full audience' : 'View full audience'}<span aria-hidden="true">{showFullAudience ? '−' : '+'}</span></button></div><div className="cd-full-audience" id="cd-full-audience" hidden={!showFullAudience}><div className="cd-audience-grid"><div className="cd-gender"><h4><LocalizedText>Gender</LocalizedText></h4><div className="cd-donut" style={{ background: `conic-gradient(#4c9ce8 0 ${audienceProof.gender[0][1]}%, #f08bb8 ${audienceProof.gender[0][1]}% 100%)` }} role="img" aria-label={audienceProof.gender.map(([label, value]) => `${value} percent ${label}`).join(', ')}><span><LocalizedText>{instagramSummary.followers}</LocalizedText><small><LocalizedText>followers</LocalizedText></small></span></div>{audienceProof.gender.map(([label, n]) => <p key={label}><i className={label === 'Women' ? 'light' : ''} /><strong>{n}%</strong> {label}</p>)}</div><div><div className="cd-audience-tabs" role="group" aria-label="Audience breakdown">{['countries', 'age', 'cities'].map(a => <button key={a} aria-pressed={audience === a} onClick={() => setAudience(a)}>{a === 'age' ? 'Age' : `Top ${a}`}</button>)}</div><Distribution title={audience === 'age' ? 'Age range' : `Top ${audience}`} rows={audienceProof[audience]} note={audience === 'countries' ? 'U.S. is my #2 audience. ↗' : undefined} /></div></div></div></section>
    <div className="cd-cta"><h3><LocalizedText>BUILDING SOMETHING</LocalizedText><br /><LocalizedText>WORTH TESTING?</LocalizedText></h3><p><LocalizedText>I work with AI and software startups on product testing, demos, and short-form UGC built from actual product use.</LocalizedText></p><a className="cta" href="#contact"><LocalizedText>Let’s work together</LocalizedText> <ArrowUpRight size={17} /></a><a className="cd-mobile-watch" href={profiles[platform]} target="_blank" rel="noopener noreferrer"><Play size={17} /> <LocalizedText>View my content</LocalizedText> <ArrowUpRight size={17} /></a></div>
    </div></section>;
}
