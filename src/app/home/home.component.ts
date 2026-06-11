import { afterNextRender, Component, DestroyRef, ElementRef, PLATFORM_ID, inject, signal, viewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FooterComponent } from '../shared/footer/footer.component';
import { GsapService } from '../shared/animations/gsap.service';
import { LottieComponent, AnimationOptions } from 'ngx-lottie';
import { SeoService } from '../core/seo.service';

interface ServiceItem {
  title: string;
  description: string;
  image: string;
  icon: 'prenatal-home' | 'profilaxis' | 'planificacion' | 'refuerzo';
}

interface PackageItem {
  name: string;
  summary: string;
  details: string[];
  whyItWorks: string;
}

interface Testimonial {
  name: string;
  role: string;
  message: string;
  testimonialImg: string;
}

interface Slide {
  id: number;
  title: string;
  eyebrow: string;
  subtitle: string;
  lead: string;
  ctaContact: { text: string; link: string };
  ctaWhatsapp: { text: string; link: string };
  imageEffect?: string;
  bgImage: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  // PASO B: el template ya no usa directivas estructurales legacy
  // (*ngIf/*ngFor/[ngSwitch]); todo el control flow es nativo de Angular 19
  // (@if/@for/@switch). CommonModule sale de imports — sólo conservamos
  // `isPlatformBrowser` desde @angular/common para el guard del carousel
  // autoplay (SSR-safe), y FooterComponent para el <app-footer>.
  imports: [FooterComponent, LottieComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
  /**
   * ViewChild signals (Angular 19). Reemplazan los `@ViewChild(..., { static: true })`
   * legacy. La API es la misma para el template (`#whoInfo`, `#whoSection`,
   * `#packagesWindow`); el cambio es que ahora se leen como signals en TS:
   *   `this.whoInfo()?.nativeElement`
   * Antes: `this.whoInfo?.nativeElement` (con el campo decorated).
   *
   * El `static: true` legacy se omite porque `viewChild()` siempre se
   * evalúa después del primer render (equivale a `static: false`, que es
   * la opción correcta para viewChilds usados en callbacks post-render).
   */
  readonly whoInfo = viewChild<ElementRef<HTMLElement>>('whoInfo');
  readonly whoSection = viewChild<ElementRef<HTMLElement>>('whoSection');
  readonly packagesWindow = viewChild<ElementRef<HTMLDivElement>>('packagesWindow');

  /**
   * Signals del estado mutable en runtime (PASO B). En PASO A se
   * exponían como getter/setter (`copyStatus()`, `currentSlide()`, etc.
   * no eran callable) para preservar la firma plana del template
   * legacy. En PASO B se quita el wrapper: el template los llama
   * directamente como función (`currentSlide()`, `whoLinesVisible()`,
   * `copyStatus()`), que es la firma natural de un signal en
   * Angular 19. La encapsulación se mantiene usando los `readonly`
   * + prefijo `_` para el backing signal y exponiendo un alias
   * `readonly` sin prefijo para uso público (test + template).
   */
  private readonly _currentSlide = signal<number>(0);
  readonly currentSlide = this._currentSlide.asReadonly();

  private readonly _copyStatus = signal<string | null>(null);
  readonly copyStatus = this._copyStatus.asReadonly();

  /**
   * `loopedPackages` se calcula una vez en el constructor desde el array
   * estático `packages`. No es signal (no cambia en runtime post-init) ni
   * necesita ser computado: se asigna una sola vez durante la construcción
   * del componente.
   */
  loopedPackages: PackageItem[] = [];

  private intervalId: ReturnType<typeof setInterval> | null = null;
  private bgFadeToggle = false;
  private gsap: any;

  lottieOptions: AnimationOptions = {
    path: '/lottie/hero.json',
    loop: true,
    autoplay: true
  };

  contactDetails = {
    email: 'darlaluje@gmail.com',
    phoneDisplay: '+593 96 111 3999',
    phoneValue: '593961113999',
    whatsappLink: 'https://wa.me/593961113999',
    defaultMessage: 'Hola, me gustaría coordinar una atención. Gracias.'
  };

  slides: Slide[] = [

    {
      id: 1,
      title: 'Salud sexual y reproductiva',
      eyebrow: 'Bienestar femenino',
      subtitle: 'Consultas ginecológicas y planificación familiar',
      lead: 'Un espacio confidencial para resolver tus dudas y cuidar de tu salud íntima con claridad y respeto.',
      ctaContact: { text: 'Contacto', link: '#contacto' },
      ctaWhatsapp: { text: 'WhatsApp', link: this.contactDetails.whatsappLink },
      imageEffect: 'effect-3',
      bgImage: '/home-header/Slide1img.webp'
    },
    {
      id: 2,
      title: 'Acompañamiento prenatal personalizado',
      eyebrow: 'Atención prenatal humanizada',
      subtitle: 'Preparación integral para el parto y la maternidad',
      lead: 'Vive tu embarazo con calma: controles, educación y escucha constante para que te sientas segura.',
      ctaContact: { text: 'Contacto', link: '#contacto' },
      ctaWhatsapp: { text: 'WhatsApp', link: this.contactDetails.whatsappLink },
      imageEffect: 'effect-2',
      bgImage: '/home-header/Slide2img.webp'
    },
    {
      id: 3,
      title: 'Postparto y apoyo a la lactancia',
      eyebrow: 'Salud integral para la mujer',
      subtitle: 'Obstetra · Cuidado de la mujer · Salud sexual y reproductiva',
      lead: 'Prevención, acompañamiento y confianza para ti en cada etapa.',
      ctaContact: { text: 'Contacto', link: '#contacto' },
      ctaWhatsapp: { text: 'WhatsApp', link: this.contactDetails.whatsappLink },
      imageEffect: 'effect-1',
      bgImage: '/home-header/Slide3img.webp'
    },
  ];

  services: ServiceItem[] = [
    {
      title: 'Salud sexual y planificación familiar',
      description: 'Asesoría en anticoncepción, salud sexual segura y toma de decisiones informadas según cada etapa de vida.',
      image: 'home-services/womens.webp',
      icon: 'planificacion'
    },
    {
      title: 'Control Prenatal y Postparto Integral',
      description: 'Acompañamiento seguro y humanizado durante todo el embarazo, con controles periódicos y educación personalizada.',
      image: 'home-services/prenatal.webp',
      icon: 'profilaxis'
    },
    {
      title: 'Control Ginecológico y Bienestar Íntimo',
      description: 'Evaluación integral anual, manejo de síntomas, alteraciones menstruales e infecciones vaginales.',
      image: 'home-services/ginecologia_general.webp',
      icon: 'prenatal-home'
    },
    {
      title: 'Menopausia y Climaterio',
      description: 'Acompañamiento físico y emocional en los cambios hormonales, con enfoque de bienestar y prevención.',
      image: 'home-services/menopausia.webp',
      icon: 'refuerzo'
    },
  ];

  packages: PackageItem[] = [
    {
      name: 'Método Anticonceptivo Ideal',
      summary: 'Asesoria y elección del método anticonceptivo que más se adapte a tí.',
      details: [
        'Sesión inicial de valoración y selección del método',
        'Control mensual para evaluar efectos secundarios',
        'Revisión a los 3 meses para control'
      ],
      whyItWorks: 'Asegura una elección informada y un seguimiento cercano.'
    },
    {
      name: 'Revisión Anual Integral',
      summary: 'Control completo para cuidar tu salud ginecológica cada año.',
      details: [
        'Consulta ginecológica',
        'Toma de Papanicolaou',
        'Exploración mamaria',
        'Evaluación del uso de método anticonceptivo',
        'Detección de infecciones o cambios hormonales',
      ],
      whyItWorks: 'Detecta a tiempo cambios importantes y mantiene tu bienestar al día.'
    },
    {
      name: 'Consulta Preconcepcional',
      summary: 'Evaluación completa antes del embarazo.',
      details: [
        'Historia clínica y revisión ginecológica',
        'Evaluación de riesgos y hábitos de salud',
        'Guía sobre suplementos, calendario fértil y preparación del cuerpo',
        'Plan personalizado para un embarazo seguro'
      ],
      whyItWorks: 'Planificar un embarazo saludable y seguro desde el inicio.'
    },
    {
      name: 'Plan Prenatal',
      summary: 'Seguimiento completo y cercano durante todo el embarazo.',
      details: [
        'Consulta prenatal mensual',
        'Evaluación materna y fetal en cada consulta',
        'Orientación nutricional y manejo de molestias frecuentes',
        'Acompañamiento por WhatsApp para dudas entre citas',
        'Revisión de resultados de laboratorios y ecografías'
      ],
      whyItWorks: 'Ofrece un seguimiento continuo y detallado que optimiza el control del embarazo.'
    },
    {
      name: 'Plan Postparto',
      summary: 'Acompañamiento para tu recuperación física y emocional después del parto.',
      details: [
        'Consulta postparto',
        'Asesoría en lactancia materna',
        'Evaluación de piso pélvico y sangrado',
        'Manejo de molestias comunes: dolor, lactancia, cicatrices',
        'Orientación en planificación familiar y retorno a tu día a día'
      ],
      whyItWorks: 'Brinda un seguimiento integral para una recuperación segura y progresiva.'
    },
  ];

  testimonials: Testimonial[] = [
    {
      name: 'Mariana y bebé Sofía',
      role: 'Aventuras en la rural Andina',
      testimonialImg: 'home-general/testimonial1.webp',
      message: 'Con Darla me sentí tranquila en cada visita. Me enseñó a respirar y a confiar en mi cuerpo.'
    },
    {
      name: 'Lucía P.',
      role: 'Plan prenatal y postparto',
      testimonialImg: 'home-general/testimonial2.webp',
      message: 'Nunca me sentí sola en el embarazo. Sus sesiones y mensajes entre citas marcaron la diferencia.'
    },
    {
      name: 'Familia Ríos',
      role: 'Método anticonceptivo ideal',
      testimonialImg: 'home-general/testimonial3.webp',
      message: 'Explicaciones claras y sin juicios. Ahora tenemos un plan que se ajusta a nuestra vida.'
    }
  ];

  coverageAreas: string[] = [
    'Tumbaco',
    'Cumbaya',
    'Quito'
  ];

  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly gsapService = inject(GsapService);
  private readonly seoService = inject(SeoService);

  constructor() {
    this.seoService.setPage({
      title: 'Inicio',
      description: 'Salud sexual y reproductiva, acompañamiento prenatal personalizado, postparto y apoyo a la lactancia por la Obstetra Darla Luje en Quito y valles.'
    });

    // Setup one-time equivalente al antiguo ngOnInit. Se ejecuta en SSR
    // y en browser; las llamadas internas con side-effects sobre
    // `document` tienen sus propios guards (updateHeroImage, copyFallback).
    this.loopedPackages = [...this.packages, ...this.packages, ...this.packages];
    this.updateHeroImage();

    // The carousel setInterval keeps the Node event loop alive (Zone.js
    // tracks it as a pending macrotask), which prevents SSR prerender
    // from reaching `applicationRef.isStable()` and times out at 30s.
    // Guarding with isPlatformBrowser is a no-op for the existing client
    // behaviour (autoplay kicks in after hydration completes) and
    // unblocks the static build of `/`.
    if (isPlatformBrowser(this.platformId)) {
      this.startAutoPlay();
    }

    // Cleanup equivalente al antiguo ngOnDestroy. DestroyRef.onDestroy
    // se invoca cuando Angular destruye el componente (navegación,
    // hot-reload, etc.), sin necesidad del lifecycle hook.
    this.destroyRef.onDestroy(() => {
      this.stopAutoPlay();
    });

    // Reemplaza ngAfterViewInit. `afterNextRender` corre únicamente
    // en el browser (SSR-safe por diseño) y se ejecuta después del
    // primer render, lo que garantiza que los viewChild signals ya
    // tengan un valor. Centraliza el setup del IntersectionObserver,
    // el reset de scroll por fragment y el centrado del packages
    // carousel.
    afterNextRender(async () => {
      this.resetScrollFromFragment();
      this.centerPackagesWindow();

      try {
        const { gsap, ScrollTrigger } = await this.gsapService.getGsap();
        this.gsap = gsap;

        // Animación inicial del primer slide del hero
        gsap.from('.hero__content > *', {
          opacity: 0,
          y: 40,
          duration: 0.7,
          stagger: 0.15,
          ease: 'power2.out',
          delay: 0.3
        });

        // Animación ScrollTrigger para la sección de Quién soy
        ScrollTrigger.batch('.who__line', {
          onEnter: (elements: any) => gsap.fromTo(elements,
            { opacity: 0, x: -30 },
            { opacity: 1, x: 0, duration: 0.6, stagger: 0.08, ease: 'power2.out', overwrite: 'auto' }
          ),
          start: 'top 85%'
        });

        // Animaciones ScrollTrigger globales para las secciones con .section-reveal
        gsap.utils.toArray('.section-reveal').forEach((section: any) => {
          gsap.from(section, {
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              toggleActions: 'play none none none'
            },
            opacity: 0,
            y: 40,
            duration: 0.6,
            ease: 'power2.out'
          });
        });
      } catch (err) {
        console.warn('GSAP dynamic initialization skipped or failed:', err);
      }
    });
  }

  startAutoPlay() {
    this.intervalId = setInterval(() => {
      this.next();
    }, 8000);
  }

  stopAutoPlay() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private transitionSlide(index: number) {
    if (!isPlatformBrowser(this.platformId)) {
      this._currentSlide.set(index);
      this.updateHeroImage();
      return;
    }

    if (this.gsap) {
      const content = document.querySelector('.hero__content');
      if (content) {
        const children = content.children;
        this.gsap.to(children, {
          opacity: 0,
          y: -20,
          duration: 0.3,
          onComplete: () => {
            this._currentSlide.set(index);
            this.updateHeroImage();
            setTimeout(() => {
              const newContent = document.querySelector('.hero__content');
              if (newContent) {
                this.gsap.fromTo(newContent.children,
                  { opacity: 0, y: 30 },
                  { opacity: 1, y: 0, duration: 0.5, stagger: 0.1, ease: 'power2.out' }
                );
              }
            }, 0);
          }
        });
      } else {
        this._currentSlide.set(index);
        this.updateHeroImage();
      }
    } else {
      this._currentSlide.set(index);
      this.updateHeroImage();
    }
  }

  next() {
    const nextIndex = (this._currentSlide() + 1) % this.slides.length;
    this.transitionSlide(nextIndex);
  }

  prev() {
    const prevIndex = (this._currentSlide() - 1 + this.slides.length) % this.slides.length;
    this.transitionSlide(prevIndex);
  }

  setSlide(index: number) {
    this.stopAutoPlay();
    this.startAutoPlay();
    this.transitionSlide(index);
  }

  updateHeroImage() {
    if (typeof document === 'undefined') {
      return;
    }
    const root = document.documentElement;
    const currentImage = this.slides[this._currentSlide()]?.bgImage;
    if (root && currentImage) {
      root.style.setProperty('--hero-slide-image', `url(${currentImage})`);
      const fadeName = this.bgFadeToggle ? 'heroBgFadeA' : 'heroBgFadeB';
      root.style.setProperty('--hero-bg-fade', fadeName);
      this.bgFadeToggle = !this.bgFadeToggle;
    }
  }

  private centerPackagesWindow() {
    const container = this.packagesWindow()?.nativeElement;
    if (!container) {
      return;
    }
    const firstCard = container.querySelector<HTMLElement>('.package-card');
    const gapValue = getComputedStyle(container).getPropertyValue('--packages-gap').trim();
    const gap = gapValue ? parseFloat(gapValue) : 16;
    const cardWidth = firstCard?.offsetWidth ?? 280;
    const blockWidth = (cardWidth + gap) * this.packages.length;
    container.scrollLeft = blockWidth;
  }

  scrollPackages(direction: 1 | -1) {
    const container = this.packagesWindow()?.nativeElement;
    if (!container) {
      return;
    }

    const firstCard = container.querySelector<HTMLElement>('.package-card');
    const gapValue = getComputedStyle(container).getPropertyValue('--packages-gap').trim();
    const gap = gapValue ? parseFloat(gapValue) : 16;
    const cardWidth = firstCard?.offsetWidth ?? 280;
    const scrollAmount = cardWidth + gap;
    const blockWidth = (cardWidth + gap) * this.packages.length;

    let target = container.scrollLeft + direction * scrollAmount;
    const lowerBound = blockWidth * 0.5;
    const upperBound = blockWidth * 1.5;
    if (target < lowerBound) {
      target += blockWidth;
    } else if (target > upperBound) {
      target -= blockWidth;
    }

    container.scrollBy({
      left: target - container.scrollLeft,
      behavior: 'smooth'
    });
  }

  copyToClipboard(value: string, label: string) {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(value)
        .then(() => this.setCopyStatus(`${label} copiado`))
        .catch(() => this.copyFallback(value, label));
      return;
    }
    this.copyFallback(value, label);
  }

  private copyFallback(value: string, label: string) {
    if (typeof document === 'undefined') {
      return;
    }
    const textarea = document.createElement('textarea');
    textarea.value = value;
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      this.setCopyStatus(`${label} copiado`);
    } catch (error) {
      this.setCopyStatus(`No se pudo copiar el ${label.toLowerCase()}`);
    } finally {
      document.body.removeChild(textarea);
    }
  }

  private setCopyStatus(message: string) {
    this._copyStatus.set(message);
    setTimeout(() => {
      if (this._copyStatus() === message) {
        this._copyStatus.set(null);
      }
    }, 2200);
  }

  private resetScrollFromFragment() {
    const hash = window.location.hash?.replace('#', '');
    if (!hash) {
      return;
    }

    // Force the hero to be visible when reloading on any section fragment (home only).
    history.replaceState(null, '', window.location.pathname + window.location.search);
    setTimeout(() => window.scrollTo({ top: 0, left: 0 }), 0);
  }
}
