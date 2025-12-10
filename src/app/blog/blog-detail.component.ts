import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BLOG_CATEGORIES, BLOG_POSTS } from './blog.data';
import { BlogCategory, BlogCategoryBlock, BlogPost, computeReadTime, isRecentlyPublished, slugFromTitle } from './blog.model';
import { FooterComponent } from '../shared/footer/footer.component';

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FooterComponent],
  templateUrl: './blog-detail.component.html',
  styleUrl: './blog-detail.component.scss'
})
export class BlogDetailComponent implements OnInit {
  post?: BlogPost;
  categories: BlogCategoryBlock[] = BLOG_CATEGORIES;
  private isBrowser = false;
  private currentSlug: string | null = null;

  constructor(
    private route: ActivatedRoute,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    this.post = BLOG_POSTS.find((item) => this.slugFor(item) === slug);
    this.currentSlug = slug ?? (this.post ? this.slugFor(this.post) : null);
    if (this.isBrowser && this.currentSlug) {
      if (this.post) {
        this.markPostAsRead(this.currentSlug);
      }
    }
  }

  categoryLabel(category: BlogCategory): string {
    const match = this.categories.find((item) => item.key === category);
    return match ? match.title : 'Blog';
  }

  slugFor(post: BlogPost): string {
    return slugFromTitle(post.title);
  }

  formattedDate(date?: string): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  readTime(post?: BlogPost): string {
    if (!post) return '';
    return computeReadTime(post.content);
  }

  isRecent(post?: BlogPost): boolean {
    if (!post?.publishedAt) return false;
    return isRecentlyPublished(post.publishedAt);
  }

  formatParagraph(paragraph: string): string {
    return paragraph.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }

  private readCookieName(slug: string): string {
    return `blog_read_${slug}`;
  }

  private markPostAsRead(slug: string): void {
    this.setCookie(this.readCookieName(slug), 'read', 180);
  }

  private setCookie(name: string, value: string, days: number): void {
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${value}; expires=${date.toUTCString()}; path=/`;
  }

}
