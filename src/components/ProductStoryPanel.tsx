import type { ReactNode } from 'react';

export function ProductStoryPanel({ title, children, aside, asideLabel }: { title: string; children: ReactNode; aside: ReactNode; asideLabel: string }) {
  return <section className="section card product-story-panel"><h2 className="section-title">{title}</h2><div className="product-story-layout"><div className="product-story-copy">{children}</div><aside className="product-story-aside" aria-label={asideLabel}>{aside}</aside></div></section>;
}
