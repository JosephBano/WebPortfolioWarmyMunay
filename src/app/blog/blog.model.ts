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
  /**
   * Cuerpo markdown crudo (sin frontmatter). Solo lo puebla
   * `BlogContentService.getPost(slug)` para alimentar al
   * componente `<markdown>` del detail view. La vista de
   * listado (`getPosts()`) no lo transfiere, para no cargar
   * el body cuando no se necesita.
   */
  markdownBody?: string;
  draft?: boolean;
}

export interface BlogCategoryBlock {
  key: BlogCategory;
  title: string;
  description: string;
}

/**
 * Metadata legible de cada categoría. La lista está hardcodeada
 * porque la fuente de verdad (los .md) sólo guarda la *key* de la
 * categoría en el frontmatter — el `title` y la `description` no
 * viven en el markdown, son metadata de UI. Si en el futuro se
 * agregan muchas categorías, se puede evaluar moverlas a un
 * JSON o a un campo del frontmatter (más complejo).
 */
export const BLOG_CATEGORIES: BlogCategoryBlock[] = [
  {
    key: 'salud-sexual-reproductiva',
    title: 'Salud sexual y reproductiva',
    description: 'Información clara sobre anticoncepción, ITS, ciclo menstrual y autonomía corporal.'
  },
  {
    key: 'embarazo-prenatal',
    title: 'Embarazo y cuidado prenatal',
    description: 'Acompañamiento seguro desde las primeras semanas hasta el nacimiento.'
  },
  {
    key: 'postparto-lactancia',
    title: 'Postparto y lactancia',
    description: 'Recuperación física y emocional, lactancia informada y bienestar materno.'
  },
  {
    key: 'ginecologia-preventiva',
    title: 'Ginecología preventiva',
    description: 'Chequeos, prevención y detección temprana para una salud íntima integral.'
  },
  {
    key: 'menopausia-climaterio',
    title: 'Menopausia y climaterio',
    description: 'Bienestar hormonal, salud ósea y acompañamiento en esta nueva etapa.'
  },
  {
    key: 'bienestar-integral-mujer',
    title: 'Bienestar integral femenino',
    description: 'Cuerpo, mente y salud emocional para cada etapa de la vida.'
  },
  {
    key: 'historias-y-reflexiones',
    title: 'Historias y reflexiones',
    description: 'Relatos, aprendizajes y acompañamiento desde la experiencia clínica.'
  }
];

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
