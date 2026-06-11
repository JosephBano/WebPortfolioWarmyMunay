import { Component, DestroyRef, HostListener, PLATFORM_ID, inject, signal } from '@angular/core';
import { ViewportScroller, isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.scss'
})
export class TopbarComponent {
  readonly isMenuOpen = signal(false);
  readonly activeSection = signal('inicio');
  readonly showFab = signal(false);
  readonly whatsappLink = `https://wa.me/593961113999?text=${encodeURIComponent('Me gustaria agendar una cita...')}`;

  private readonly isHomeRoute = signal(true);
  private readonly sectionIds = [
    'inicio',
    'servicios',
    'paquetes',
    'quien-soy',
    'contacto'
  ];
  private readonly router = inject(Router);
  private readonly viewportScroller = inject(ViewportScroller);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.watchRouteChanges();
    // handleScroll() → updateActiveSection() toca `window.scrollY` y
    // `document.getElementById`. El `@HostListener('window:scroll')` de
    // abajo sólo dispara en browser, así que la rama browser está cubierta.
    // Pero la llamada explícita desde el constructor corre también en
    // SSR/prerender, donde `window` no existe → error en stderr durante
    // el build. Guard.
    if (isPlatformBrowser(this.platformId)) {
      this.handleScroll();
    }
  }

  toggleMenu() {
    this.isMenuOpen.update((v) => !v);
  }

  closeMenu() {
    this.isMenuOpen.set(false);
  }

  async navigateTo(fragment: string, event?: Event) {
    event?.preventDefault();
    this.closeMenu();

    await this.router.navigate(['/'], { fragment, queryParamsHandling: 'preserve' });
    setTimeout(() => {
      this.viewportScroller.setOffset([0, 80]);
      this.viewportScroller.scrollToAnchor(fragment);
    }, 120);
  }

  @HostListener('window:scroll')
  @HostListener('window:resize')
  handleScroll() {
    if (!this.isHomeRoute()) {
      return;
    }
    this.updateActiveSection();
    this.showFab.set(this.activeSection() !== 'inicio');
  }

  private updateActiveSection() {
    const scrollPos = window.scrollY + 120;
    let current = this.activeSection();

    for (const id of this.sectionIds) {
      const el = document.getElementById(id);
      if (!el) continue;

      const offsetTop = el.offsetTop;
      const offsetBottom = offsetTop + el.offsetHeight;

      if (scrollPos >= offsetTop && scrollPos < offsetBottom) {
        current = id;
        break;
      }
    }

    this.activeSection.set(current);
  }

  private watchRouteChanges() {
    const setState = (url: string) => {
      const cleanUrl = url.split('#')[0];
      const isHome = cleanUrl === '/' || cleanUrl === '';
      this.isHomeRoute.set(isHome);
      if (!isHome) {
        this.activeSection.set('blog');
        this.showFab.set(false);
        return;
      }
      this.activeSection.set('inicio');
      this.showFab.set(false);
      // Misma razón que en el constructor: handleScroll toca window,
      // y aunque schedulemos el setTimeout en SSR, el callback no debe
      // dispararse en Node (window no existe).
      if (isPlatformBrowser(this.platformId)) {
        setTimeout(() => this.handleScroll(), 0);
      }
    };

    setState(this.router.url);
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((event: NavigationEnd) => setState(event.urlAfterRedirects));
  }
}
