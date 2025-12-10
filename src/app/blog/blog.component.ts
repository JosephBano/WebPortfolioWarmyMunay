import { AfterViewInit, Component, ElementRef, Inject, OnInit, PLATFORM_ID, QueryList, ViewChildren } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BLOG_CATEGORIES, BLOG_POSTS } from './blog.data';
import { BlogCategory, BlogCategoryBlock, BlogPost, computeReadTime, isRecentlyPublished, slugFromTitle } from './blog.model';
import { FooterComponent } from '../shared/footer/footer.component';

interface CategoryView {
  key: string;
  title: string;
  description: string;
  posts: BlogPost[];
}

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [CommonModule, RouterLink, FooterComponent],
  templateUrl: './blog.component.html',
  styleUrl: './blog.component.scss'
})
export class BlogComponent implements OnInit, AfterViewInit {
  @ViewChildren('railRef') rails!: QueryList<ElementRef<HTMLElement>>;
  posts: BlogPost[] = BLOG_POSTS;
  recommended: BlogPost[] = [];
  categoryViews: CategoryView[] = [];
  categories: BlogCategoryBlock[] = BLOG_CATEGORIES;
  railState: Record<string, { canPrev: boolean; canNext: boolean }> = {};
  readMap: Record<string, boolean> = {};
  private isBrowser = false;
  trackByPost = (_: number, post: BlogPost) => this.slugFor(post);
  trackByCategory = (_: number, category: CategoryView) => category.key;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (this.isBrowser) {
      this.readMap = this.readStatusFromCookies();
    }
    this.recommended = this.posts.filter((post) => post.featured);
    this.categoryViews = this.buildCategoryViews();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.rails.forEach((rail) => this.updateRailState(rail.nativeElement.dataset['rail'] || '', rail.nativeElement));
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
    return computeReadTime(post.content);
  }

  isRead(post: BlogPost): boolean {
    return !!this.readMap[this.slugFor(post)];
  }

  isRecent(post: BlogPost): boolean {
    return isRecentlyPublished(post.publishedAt);
  }

  private buildCategoryViews(): CategoryView[] {
    const grouped = this.posts.reduce<Record<string, BlogPost[]>>((acc, post) => {
      post.categories.forEach((key) => {
        acc[key] = acc[key] ? [...acc[key], post] : [post];
      });
      return acc;
    }, {});

    return Object.entries(grouped).map(([key, posts]) => {
      const meta = this.categories.find((item) => item.key === key);
      return {
        key,
        posts,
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
    this.railState[key] = {
      canPrev: scrollLeft > tolerance,
      canNext: scrollLeft + clientWidth < scrollWidth - tolerance
    };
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
