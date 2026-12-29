import type { LucideIcon } from 'lucide-react';

export function DocIcon({ icon: Icon, tone = 'blue' }: { icon: LucideIcon; tone?: string }) {
  return <span className={`doc-icon doc-tone-${tone}`}><Icon size={21} strokeWidth={1.7} aria-hidden="true" /></span>;
}
