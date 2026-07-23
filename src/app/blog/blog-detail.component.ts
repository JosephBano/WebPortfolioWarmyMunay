import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MarkdownComponent, provideMarkdown } from 'ngx-markdown';
import { map, switchMap } from 'rxjs/operators';
import { BLOG_CATEGORIES, BlogCategory, BlogCategoryBlock, BlogPost, isRecentlyPublished, slugFromTitle } from './blog.model';
import { BlogContentService } from './blog-content.service';
import { FooterComponent } from '../shared/footer/footer.component';
import { DOCUMENT } from '@angular/common';
import { SeoService } from '../core/seo.service';

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [RouterLink, FooterComponent, MarkdownComponent],
  // Wave 2 — T0014: provideMarkdown() is scoped here so the marked
  // dependency is only bundled when the blog detail route is loaded.
  providers: [provideMarkdown()],
  templateUrl: './blog-detail.component.html',
  styleUrl: './blog-detail.component.scss'
})
export class BlogDetailComponent {
  /**
   * Post cargado vía `BlogContentService.getPost(slug)`. `null` mientras
   * el fetch está en curso o cuando el slug no existe. El template usa
   * `@if (post()) { … } @else if (loading()) { … } @else { … }` para
   * mostrar contenido, loading o 404 según corresponda.
   */
  readonly post = signal<BlogPost | null>(null);
  /**
   * `true` hasta que el `getPost()` resuelve (sea con datos o null).
   * En SSR/prerender la app no se considera estable hasta que todos
   * los fetches completen, así que el HTML capturado ya muestra el
   * post (o el 404) — no llega a verse "Cargando..." en producción.
   */
  readonly loading = signal<boolean>(true);
  readonly categories: BlogCategoryBlock[] = BLOG_CATEGORIES;

  private readonly route = inject(ActivatedRoute);
  private readonly blogService = inject(BlogContentService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly seoService = inject(SeoService);
  private readonly document = inject(DOCUMENT);

  constructor() {
    this.route.paramMap.pipe(
      map((params) => params.get('slug') ?? ''),
      switchMap((slug) => this.blogService.getPost(slug)),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((post) => {
      this.post.set(post ?? null);
      this.loading.set(false);

      if (post) {
        this.seoService.setPage({
          title: post.title,
          description: post.excerpt || '',
          image: post.image ? `https://obs-darla-tamayo.netlify.app/${post.image}` : undefined
        });
        this.setJsonLd(post);
      }
    });

    this.destroyRef.onDestroy(() => {
      const script = this.document.getElementById('json-ld-article');
      if (script) {
        script.remove();
      }
    });
  }

  private setJsonLd(post: BlogPost) {
    let script = this.document.getElementById('json-ld-article') as HTMLScriptElement;
    if (!script) {
      script = this.document.createElement('script');
      script.type = 'application/ld+json';
      script.id = 'json-ld-article';
      this.document.head.appendChild(script);
    }
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": post.title,
      "datePublished": post.publishedAt || '2026-06-11',
      "author": { "@type": "Person", "name": "Darla Karely Luje Tamayo" },
      "publisher": { 
        "@type": "Organization",
        "name": "Obs. Darla Karely Luje Tamayo",
        "logo": {
          "@type": "ImageObject",
          "url": "https://obs-darla-tamayo.netlify.app/shared/ginecologia_logo.webp"
        }
      }
    };
    script.text = JSON.stringify(jsonLd);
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

  readTime(post?: BlogPost | null): string {
    if (!post) return '';
    // El service pre-computa `readTime` en el metadata con la
    // misma función que en el listado, así que el valor es
    // consistente entre la card de /blog y el detail.
    return post.readTime ?? '';
  }

  isRecent(post?: BlogPost | null): boolean {
    if (!post?.publishedAt) return false;
    return isRecentlyPublished(post.publishedAt);
  }
}
