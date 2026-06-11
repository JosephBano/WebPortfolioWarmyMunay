import { Component, DestroyRef, ElementRef, PLATFORM_ID, QueryList, ViewChildren, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BLOG_CATEGORIES, BlogCategory, BlogCategoryBlock, BlogPost, isRecentlyPublished, slugFromTitle } from './blog.model';
import { BlogContentService } from './blog-content.service';
import { FooterComponent } from '../shared/footer/footer.component';
import { SeoService } from '../core/seo.service';

interface CategoryView {
  key: string;
  title: string;
  description: string;
  posts: BlogPost[];
}

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [RouterLink, FooterComponent],
  templateUrl: './blog.component.html',
  styleUrl: './blog.component.scss'
})
export class BlogComponent {
  @ViewChildren('railRef') rails!: QueryList<ElementRef<HTMLElement>>;

  /**
   * Lista de posts. Vacía hasta que `BlogContentService.getPosts()`
   * resuelve; el template se re-renderiza automáticamente cuando
   * el subscribe setea el array. En SSR/prerender, el HTTP fetch
   * de los .md corre en Node (HttpClient + withFetch) y completa
   * antes de que la app se considere estable, así que el HTML
   * prerenderizado ya trae las 21 cards.
   */
  readonly posts = signal<BlogPost[]>([]);
  /**
   * Derivado: posts con `featured: true`. `computed` re-deriva
   * automáticamente cuando `posts` cambia — no hace falta setear
   * en el subscribe.
   */
  readonly recommended = computed<BlogPost[]>(() => this.posts().filter((post) => post.featured));
  /**
   * Derivado: posts agrupados por categoría. Misma mecánica que
   * `recommended`: `computed` se invalida cuando `posts` cambia.
   */
  readonly categoryViews = computed<CategoryView[]>(() => this.buildCategoryViews(this.posts()));
  readonly categories: BlogCategoryBlock[] = BLOG_CATEGORIES;
  readonly railState = signal<Record<string, { canPrev: boolean; canNext: boolean }>>({});
  readonly readMap = signal<Record<string, boolean>>({});

  private readonly blogService = inject(BlogContentService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly seoService = inject(SeoService);

  constructor() {
    this.seoService.setPage({
      title: 'Blog',
      description: 'Artículos sobre salud femenina, embarazo, parto, lactancia materna y cuidado prenatal/postparto por la Obstetra Darla Luje.'
    });

    if (isPlatformBrowser(this.platformId)) {
      this.readMap.set(this.readStatusFromCookies());
    }
    this.blogService.getPosts().pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((posts) => {
      this.posts.set(posts);
      // ngAfterViewInit ya pasó en el primer paint, pero las cards
      // aún no existían en el DOM cuando corrió. Re-disparamos el
      // cálculo de estado de los carruseles ahora que los rails
      // tienen contenido. setTimeout(0) deja que Angular termine
      // el ciclo de change detection y actualice el DOM.
      setTimeout(() => this.refreshAllRailStates());
    });
  }

  private refreshAllRailStates(): void {
    if (!this.rails) return;
    this.rails.forEach((rail) => {
      const el = rail?.nativeElement;
      if (!el?.dataset) return; // SSR edge: dataset ausente en algunos renders transitorios
      const key = el.dataset['rail'] || '';
      this.updateRailState(key, el);
    });
  }

  categoryLabel(category: BlogCategory): string {
    const match = this.categories.find((item) => item.key === category);
    return match ? match.title : 'Blog';
  }

  slugFor(post: BlogPost): string {
    return slugFromTitle(post.title);
  }

  readTime(post: BlogPost): string {
    // El service pre-computa `readTime` en el metadata (vía
    // word count del body). Como `toBlogPost` y `toMetadata`
    // ambos setean el campo con la misma función, el valor es
    // consistente entre la card de /blog y el detail.
    return post.readTime ?? '';
  }

  isRead(post: BlogPost): boolean {
    return !!this.readMap()[this.slugFor(post)];
  }

  isRecent(post: BlogPost): boolean {
    return isRecentlyPublished(post.publishedAt);
  }

  private buildCategoryViews(posts: BlogPost[]): CategoryView[] {
    const grouped = posts.reduce<Record<string, BlogPost[]>>((acc, post) => {
      post.categories.forEach((key) => {
        acc[key] = acc[key] ? [...acc[key], post] : [post];
      });
      return acc;
    }, {});

    return Object.entries(grouped).map(([key, items]) => {
      const meta = this.categories.find((item) => item.key === key);
      return {
        key,
        posts: items,
        title: meta?.title ?? this.prettyLabel(key),
        description: meta?.description ?? `Más sobre ${this.prettyLabel(key)}`
      };
    });
  }

  private prettyLabel(key: string): string {
    return key
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }

  primaryCategory(post: BlogPost): BlogCategory | undefined {
    return post.categories[0];
  }

  /**
   * Helpers que envuelven `railState()` con un default seguro.
   * `Record<string, T>` en TypeScript no incluye `undefined` para
   * keys inexistentes (el index signature devuelve `T`), por lo
   * que `railState()[key]?.canPrev` dispara NG8107 ("optional
   * chain sobre un tipo no-nullable"). Encapsular la lectura en
   * un método con `?? false` evita el warning y centraliza el
   * fallback.
   */
  canPrev(key: string): boolean {
    return this.railState()[key]?.canPrev ?? false;
  }

  canNext(key: string): boolean {
    return this.railState()[key]?.canNext ?? false;
  }

  onRailScroll(key: string, event: Event): void {
    this.updateRailState(key, event.target as HTMLElement);
  }

  scrollRail(key: string, direction: 1 | -1): void {
    const el = this.findRail(key);
    if (!el) return;
    const delta = el.clientWidth * 0.9 * direction;
    el.scrollBy({ left: delta, behavior: 'smooth' });
    setTimeout(() => this.updateRailState(key, el), 250);
  }

  private findRail(key: string): HTMLElement | undefined {
    return this.rails
      .map((rail) => rail.nativeElement)
      .find((railEl) => railEl.dataset['rail'] === key);
  }

  private updateRailState(key: string, el?: HTMLElement): void {
    const railEl = el ?? this.findRail(key);
    if (!railEl || !key) return;
    const { scrollLeft, scrollWidth, clientWidth } = railEl;
    const tolerance = 4;
    this.railState.set({
      ...this.railState(),
      [key]: {
        canPrev: scrollLeft > tolerance,
        canNext: scrollLeft + clientWidth < scrollWidth - tolerance
      }
    });
  }

  private readStatusFromCookies(): Record<string, boolean> {
    const result: Record<string, boolean> = {};
    const cookies = (document.cookie || '').split(';');
    cookies.forEach((raw) => {
      const [name, value] = raw.split('=').map((part) => part.trim());
      if (name?.startsWith('blog_read_') && value === 'read') {
        const slug = name.replace('blog_read_', '');
        if (slug) {
          result[slug] = true;
        }
      }
    });
    return result;
  }
}
