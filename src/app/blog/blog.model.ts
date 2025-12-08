export type BlogCategory =
  | 'salud-mujer'
  | 'salud-sexual'
  | 'cuidados-prenatales'
  | 'cuidados-postparto'
  | 'salud-mujer-mayor';

export interface BlogPost {
  title: string;
  excerpt: string;
  slug: string;
  image: string;
  category: BlogCategory;
  readTime: string;
  featured?: boolean;
  content: string[];
}

export interface BlogCategoryBlock {
  key: BlogCategory;
  title: string;
  description: string;
}
