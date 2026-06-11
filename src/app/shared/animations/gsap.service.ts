import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class GsapService {
  private readonly platformId = inject(PLATFORM_ID);
  private initPromise?: Promise<{ gsap: any; ScrollTrigger: any }>;

  getGsap(): Promise<{ gsap: any; ScrollTrigger: any }> {
    if (!isPlatformBrowser(this.platformId)) {
      return Promise.reject('GSAP is only available in the browser.');
    }
    if (!this.initPromise) {
      this.initPromise = (async () => {
        const { gsap } = await import('gsap');
        const { ScrollTrigger } = await import('gsap/ScrollTrigger');
        gsap.registerPlugin(ScrollTrigger);
        return { gsap, ScrollTrigger };
      })();
    }
    return this.initPromise;
  }
}
