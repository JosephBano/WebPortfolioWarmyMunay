import { Component, AfterViewInit, ElementRef, ViewChildren, QueryList, Inject, PLATFORM_ID, OnDestroy, OnInit, ChangeDetectorRef } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { SeoService } from '../core/seo.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements AfterViewInit, OnInit, OnDestroy {
  @ViewChildren('reveal') revealElements!: QueryList<ElementRef>;

  bgImages = [
    '/home-header/Slide1img.webp',
    '/home-header/Slide2img.webp',
    '/home-header/Slide3img.webp'
  ];
  currentBgIndex = 0;
  private intervalId: any;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private cdr: ChangeDetectorRef,
    private seo: SeoService
  ) {}

  ngOnInit(): void {
    this.seo.setPage({
      title: 'Inicio',
      description: 'Acompañamiento obstétrico humano y basado en evidencia en Quito y valles: control prenatal, plan de parto, postparto y lactancia con la Obs. Darla Luje.'
    });
  }

  ngAfterViewInit() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // Auto play background slider
    this.startBgSlider();

    // Reveal Animations
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

    // Scroll Spy for Navigation Links
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          const links = document.querySelectorAll('.nav__links a');
          links.forEach((l) => {
            l.classList.toggle('active', l.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { threshold: 0.4 });

    document.querySelectorAll('section[id]').forEach((s) => spy.observe(s));
  }

  startBgSlider() {
    this.intervalId = setInterval(() => {
      this.currentBgIndex = (this.currentBgIndex + 1) % this.bgImages.length;
      this.cdr.detectChanges();
    }, 6000);
  }

  ngOnDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }
}
