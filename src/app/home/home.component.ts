import { Component, OnInit, OnDestroy, AfterViewInit, ElementRef, ViewChild, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { trigger, transition, style, animate } from '@angular/animations';
import { FooterComponent } from '../shared/footer/footer.component';

interface ServiceItem {
  title: string;
  description: string;
  image: string;
  icon: 'prenatal-home' | 'profilaxis' | 'lactancia' | 'postparto' | 'planificacion' | 'refuerzo';
}

interface PackageItem {
  name: string;
  summary: string;
  details: string[];
  price: string;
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
  imports: [CommonModule, RouterModule, FooterComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  animations: [
    trigger('slideAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(12px)' }),
        animate('650ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ]),
      transition(':leave', [
        animate('450ms ease-in', style({ opacity: 0, transform: 'translateY(-8px)' }))
      ])
    ])
  ]
})
export class HomeComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('whoInfo', { static: true }) whoInfo?: ElementRef<HTMLElement>;
  @ViewChild('whoSection', { static: true }) whoSection?: ElementRef<HTMLElement>;
  @ViewChild('packagesWindow', { static: true }) packagesWindow?: ElementRef<HTMLDivElement>;
  currentSlide = 0;
  whoLinesVisible = false;
  private intervalId: any;
  private bgFadeToggle = false;
  private whoObserver?: IntersectionObserver;
  loopedPackages: PackageItem[] = [];
  copyStatus: string | null = null;
  private isBrowser: boolean;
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
      title: 'Control prenatal a domicilio',
      description: 'Visitas en casa con seguimiento cercano y humano para que te sientas acompañada.',
      image: 'home-services/kitimg.webp',
      icon: 'prenatal-home'
    },
    {
      title: 'Profilaxis prenatal',
      description: 'Ejercicios y educación amable para preparar tu cuerpo y mente para el parto.',
      image: 'home-services/ecografia.webp',
      icon: 'profilaxis'
    },
    {
      title: 'Asesoría en lactancia',
      description: 'Guía práctica y apoyo emocional para un inicio de lactancia tranquilo.',
      image: 'home-services/prenatal.webp',
      icon: 'lactancia'
    },
    {
      title: 'Control postparto a domicilio',
      description: 'Chequeos integrales para mamá y bebé con un trato respetuoso y cálido.',
      image: 'home-services/postpartoimg.webp',
      icon: 'postparto'
    },
    {
      title: 'Planificación familiar y salud sexual',
      description: 'Consejería clara y confidencial para elegir lo que mejor se adapte a ti.',
      image: 'home-services/womens.webp',
      icon: 'planificacion'
    },
    {
      title: 'Profilaxis prenatal (refuerzo)',
      description: 'Sesiones de respiración, movilidad y calma para que llegues al parto con confianza.',
      image: 'home-services/pregnantExc.webp',
      icon: 'refuerzo'
    }
  ];

  packages: PackageItem[] = [
    {
      name: 'Mamá Segura',
      summary: 'Paquete mensual de seguimiento',
      details: [
        '4 sesiones al mes combinando controles y profilaxis',
        'Apoyo por WhatsApp o llamada entre citas'
      ],
      price: '$90',
      whyItWorks: 'Te da ritmo, tranquilidad y acompañamiento constante.'
    },
    {
      name: 'Acompañamiento Premium',
      summary: 'Paquete completo 10-40 semanas',
      details: [
        '9-10 controles prenatales a lo largo del embarazo',
        '4 sesiones de profilaxis',
        '2 sesiones de lactancia',
        '1 visita postparto',
        'Atención por WhatsApp cuando lo necesites'
      ],
      price: '$350',
      whyItWorks: 'Todo en un solo plan para que disfrutes el proceso sin preocuparte por la logística.'
    },
    {
      name: 'Transición y Lactancia',
      summary: 'Paquete parto y postparto',
      details: [
        '2 sesiones finales de profilaxis',
        'Acompañamiento emocional cercano al parto',
        '2 sesiones de lactancia',
        '1 control postparto'
      ],
      price: '$130',
      whyItWorks: 'Enfocado en el momento clave: te acompaño en el nacimiento y en la lactancia temprana.'
    },
    {
      name: 'Salud Sexual y Planificación',
      summary: 'Pack especial',
      details: [
        '2 sesiones de consejería',
        'Seguimiento breve para resolver dudas'
      ],
      price: '$35-40',
      whyItWorks: 'Acompañamiento confidencial y respetuoso para decidir con calma.'
    }
  ];

  testimonials: Testimonial[] = [
    {
      name: 'Mariana y bebé Sofía',
      role: 'Control prenatal + lactancia',
      testimonialImg: 'home-general/testimonial1.webp',
      message: 'Con Darla me sentí tranquila en cada visita. Me enseñó a respirar y a confiar en mi cuerpo.'
    },
    {
      name: 'Lucía P.',
      role: 'Acompañamiento Premium',
      testimonialImg: 'home-general/testimonial2.webp',
      message: 'Nunca me sentí sola en el embarazo. Sus sesiones y mensajes entre citas marcaron la diferencia.'
    },
    {
      name: 'Familia Ríos',
      role: 'Planificación familiar',
      testimonialImg: 'home-general/testimonial3.webp',
      message: 'Explicaciones claras y sin juicios. Ahora tenemos un plan que se ajusta a nuestra vida.'
    }
  ];

  coverageAreas: string[] = [
    'Tumbaco',
    'Cumbaya',
    'Quito, Ecuador'
  ];

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit() {
    this.loopedPackages = [...this.packages, ...this.packages, ...this.packages];
    this.updateHeroImage();
    this.startAutoPlay();
  }

  ngAfterViewInit() {
    if (!this.isBrowser) {
      return;
    }

    this.resetScrollFromFragment();

    const target = this.whoSection?.nativeElement || this.whoInfo?.nativeElement;
    if (!target) {
      return;
    }

    if (!('IntersectionObserver' in window)) {
      this.triggerWhoLines();
      return;
    }

    this.whoObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          this.triggerWhoLines();
        }
      });
    }, { threshold: 0.25 });

    this.whoObserver.observe(target);
    setTimeout(() => this.centerPackagesWindow(), 0);
  }

  ngOnDestroy() {
    this.stopAutoPlay();
    this.whoObserver?.disconnect();
  }

  onWhoFocus() {
    this.triggerWhoLines();
  }

  private triggerWhoLines() {
    if (this.whoLinesVisible) {
      return;
    }
    this.whoLinesVisible = true;
    this.whoObserver?.disconnect();
  }

  startAutoPlay() {
    this.intervalId = setInterval(() => {
      this.next();
    }, 8000);
  }

  stopAutoPlay() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  next() {
    this.currentSlide = (this.currentSlide + 1) % this.slides.length;
    this.updateHeroImage();
  }

  prev() {
    this.currentSlide = (this.currentSlide - 1 + this.slides.length) % this.slides.length;
    this.updateHeroImage();
  }

  setSlide(index: number) {
    this.currentSlide = index;
    this.stopAutoPlay();
    this.startAutoPlay();
    this.updateHeroImage();
  }

  updateHeroImage() {
    if (typeof document === 'undefined') {
      return;
    }
    const root = document.documentElement;
    const currentImage = this.slides[this.currentSlide]?.bgImage;
    if (root && currentImage) {
      root.style.setProperty('--hero-slide-image', `url(${currentImage})`);
      const fadeName = this.bgFadeToggle ? 'heroBgFadeA' : 'heroBgFadeB';
      root.style.setProperty('--hero-bg-fade', fadeName);
      this.bgFadeToggle = !this.bgFadeToggle;
    }
  }

  private centerPackagesWindow() {
    const container = this.packagesWindow?.nativeElement;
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
    const container = this.packagesWindow?.nativeElement;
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
    this.copyStatus = message;
    setTimeout(() => {
      if (this.copyStatus === message) {
        this.copyStatus = null;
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
