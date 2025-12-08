import { AfterViewInit, Component, ElementRef, QueryList, ViewChildren } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BLOG_CATEGORIES, BLOG_POSTS } from './blog.data';
import { BlogCategory, BlogCategoryBlock, BlogPost } from './blog.model';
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
export class BlogComponent implements AfterViewInit {
  @ViewChildren('railRef') rails!: QueryList<ElementRef<HTMLElement>>;
  posts: BlogPost[] = BLOG_POSTS;
  categories: BlogCategoryBlock[] = BLOG_CATEGORIES;
  railState: Record<string, { canPrev: boolean; canNext: boolean }> = {};

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.rails.forEach((rail) => this.updateRailState(rail.nativeElement.dataset['rail'] || '', rail.nativeElement));
    });
  }

  recommendedPosts(): BlogPost[] {
    return this.posts.filter(
      (post) =>
        post.featured &&
        post.category !== 'cuidados-prenatales' &&
        post.category !== 'cuidados-postparto'
    );
  }

  categoryLabel(category: BlogCategory): string {
    const match = this.categories.find((item) => item.key === category);
    return match ? match.title : 'Blog';
  }

  categoriesWithPosts(): CategoryView[] {
    const grouped = this.posts.reduce<Record<string, BlogPost[]>>((acc, post) => {
      const key = post.category;
      acc[key] = acc[key] ? [...acc[key], post] : [post];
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
}
