export type BlogCategory =
  | 'salud-sexual-reproductiva'
  | 'embarazo-prenatal'
  | 'postparto-lactancia'
  | 'ginecologia-preventiva'
  | 'menopausia-climaterio'
  | 'bienestar-integral-mujer'
  | 'historias-y-reflexiones';

export interface BlogPost {
  title: string;
  excerpt: string;
  image: string;
  categories: BlogCategory[];
  readTime?: string;
  featured?: boolean;
  publishedAt: string; // ISO date
  content: string[];
}

export interface BlogCategoryBlock {
  key: BlogCategory;
  title: string;
  description: string;
}

export const RECENT_POST_DAYS = 14;

export function slugFromTitle(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
    .replace(/-{2,}/g, '-');
}

export function isRecentlyPublished(date: string, windowInDays: number = RECENT_POST_DAYS): boolean {
  const published = new Date(date);
  if (Number.isNaN(published.getTime())) return false;
  const diffDays = (Date.now() - published.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays <= windowInDays;
}

export function computeReadTime(content: string[]): string {
  const text = content.join(' ');
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const minutes = Math.max(1, Math.ceil(words / 220));
  return `${minutes} min`;
}
