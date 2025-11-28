import { Component, HostListener, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule, ViewportScroller } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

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
        this.handleScroll();
    }

    ngOnDestroy() {
        // No-op for now, kept for interface completeness.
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
}
