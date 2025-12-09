import { Component, HostListener, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule, ViewportScroller } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Subscription, filter } from 'rxjs';

@Component({
    selector: 'app-topbar',
    standalone: true,
    imports: [CommonModule, RouterLink, RouterLinkActive],
    templateUrl: './topbar.component.html',
    styleUrl: './topbar.component.scss'
})
export class TopbarComponent implements OnInit, OnDestroy {
    isMenuOpen = false;
    activeSection = 'inicio';
    showFab = false;
    readonly whatsappLink = `https://wa.me/593961113999?text=${encodeURIComponent('Me gustaria agendar una cita...')}`;
    private isHomeRoute = true;
    private routerEventsSub?: Subscription;
    private readonly sectionIds = [
        'inicio',
        'servicios',
        'paquetes',
        'quien-soy',
        'contacto'
    ];
    private router = inject(Router);
    private viewportScroller = inject(ViewportScroller);

    ngOnInit() {
        this.watchRouteChanges();
        this.handleScroll();
    }

    ngOnDestroy() {
        this.routerEventsSub?.unsubscribe();
    }

    toggleMenu() {
        this.isMenuOpen = !this.isMenuOpen;
    }

    closeMenu() {
        this.isMenuOpen = false;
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
        if (!this.isHomeRoute) {
            return;
        }
        this.updateActiveSection();
        this.showFab = this.activeSection !== 'inicio';
    }

    private updateActiveSection() {
        const scrollPos = window.scrollY + 120;
        let current = this.activeSection;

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

        this.activeSection = current;
    }

    private watchRouteChanges() {
        const setState = (url: string) => {
            const cleanUrl = url.split('#')[0];
            this.isHomeRoute = cleanUrl === '/' || cleanUrl === '';
            if (!this.isHomeRoute) {
                this.activeSection = 'blog';
                this.showFab = false;
                return;
            }
            this.activeSection = 'inicio';
            this.showFab = false;
            setTimeout(() => this.handleScroll(), 0);
        };

        setState(this.router.url);
        this.routerEventsSub = this.router.events
            .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
            .subscribe((event) => setState(event.urlAfterRedirects));
    }
}
