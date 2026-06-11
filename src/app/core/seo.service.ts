import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/common';

export interface SeoConfig {
  title: string;
  description: string;
  image?: string;
  url?: string;
}

@Injectable({
  providedIn: 'root'
})
export class SeoService {
  private readonly titleService = inject(Title);
  private readonly metaService = inject(Meta);
  private readonly document = inject(DOCUMENT);

  setPage(config: SeoConfig) {
    const siteTitle = `${config.title} | Obstetra Darla Luje`;
    this.titleService.setTitle(siteTitle);

    // Meta Description
    this.updateMeta('description', config.description);

    // Open Graph / Facebook
    this.updateMeta('og:title', siteTitle);
    this.updateMeta('og:description', config.description);
    this.updateMeta('og:image', config.image || 'https://obs-darla-tamayo.netlify.app/shared/ginecologia_logo.webp');
    this.updateMeta('og:url', config.url || this.document.URL);
    this.updateMeta('og:type', 'website');

    // Twitter
    this.updateMeta('twitter:card', 'summary_large_image');
    this.updateMeta('twitter:title', siteTitle);
    this.updateMeta('twitter:description', config.description);
    this.updateMeta('twitter:image', config.image || 'https://obs-darla-tamayo.netlify.app/shared/ginecologia_logo.webp');
  }

  private updateMeta(name: string, content: string) {
    const isProperty = name.startsWith('og:') || name.startsWith('twitter:') || name === 'description';
    const attribute = isProperty ? (name.startsWith('og:') ? 'property' : 'name') : 'name';
    
    if (this.metaService.getTag(`${attribute}="${name}"`)) {
      this.metaService.updateTag({ [attribute]: name, content });
    } else {
      this.metaService.addTag({ [attribute]: name, content });
    }
  }
}
