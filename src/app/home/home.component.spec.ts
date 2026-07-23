import { TestBed, ComponentFixture } from '@angular/core/testing';
import { HomeComponent } from './home.component';
import { SeoService } from '../core/seo.service';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let seoServiceSpy: jasmine.SpyObj<SeoService>;

  beforeEach(async () => {
    const spy = jasmine.createSpyObj('SeoService', ['setPage']);

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        { provide: SeoService, useValue: spy },
        { provide: ActivatedRoute, useValue: { paramMap: of(new Map()) } }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    seoServiceSpy = TestBed.inject(SeoService) as jasmine.SpyObj<SeoService>;
    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should call SeoService.setPage on init', () => {
    expect(seoServiceSpy.setPage).toHaveBeenCalledWith(jasmine.objectContaining({
      title: 'Inicio'
    }));
  });

  // Wave 1 — T0003 (img absolute URLs)
  it('should not render any <img> with src pointing to the absolute domain obs-darla-tamayo.netlify.app', () => {
    const imgs: NodeListOf<HTMLImageElement> = fixture.nativeElement.querySelectorAll('img');
    const offenders = Array.from(imgs).filter((img) =>
      (img.getAttribute('src') || '').includes('obs-darla-tamayo.netlify.app')
    );
    expect(offenders.length)
      .withContext(`Found <img> with absolute domain URL: ${offenders.map((i) => i.getAttribute('src')).join(', ')}`)
      .toBe(0);
  });

  // Wave 1 — T0005 (heading hierarchy)
  it('should render exactly 5 h3 and 0 h4 within #etapas', () => {
    const section: HTMLElement | null = fixture.nativeElement.querySelector('section#etapas');
    expect(section).withContext('section#etapas must exist').toBeTruthy();
    const h3Count = section!.querySelectorAll('h3').length;
    const h4Count = section!.querySelectorAll('h4').length;
    expect(h3Count).toBe(5);
    expect(h4Count).toBe(0);
  });

  it('should render exactly 1 h3 and 0 h4 within .cover-card', () => {
    const cover: HTMLElement | null = fixture.nativeElement.querySelector('.cover-card');
    expect(cover).withContext('.cover-card must exist').toBeTruthy();
    const h3Count = cover!.querySelectorAll('h3').length;
    const h4Count = cover!.querySelectorAll('h4').length;
    expect(h3Count).toBe(1);
    expect(h4Count).toBe(0);
  });

  it('should render exactly 4 h3 and 0 h4 within #politicas', () => {
    const section: HTMLElement | null = fixture.nativeElement.querySelector('section#politicas');
    expect(section).withContext('section#politicas must exist').toBeTruthy();
    const h3Count = section!.querySelectorAll('h3').length;
    const h4Count = section!.querySelectorAll('h4').length;
    expect(h3Count).toBe(4);
    expect(h4Count).toBe(0);
  });

  // Wave 2 — T0012: <img> must carry width/height/decoding for CLS + LCP
  function findImgByAltSubstring(substr: string): HTMLImageElement {
    const imgs = Array.from(fixture.nativeElement.querySelectorAll('img')) as HTMLImageElement[];
    const match = imgs.find((i) => (i.getAttribute('alt') || '').includes(substr));
    expect(match).withContext(`img with alt containing "${substr}" must exist`).toBeTruthy();
    return match!;
  }

  it('hero <img> who.webp must have width=280 height=360 fetchpriority=high decoding=async', () => {
    const img = findImgByAltSubstring('Obstetra Darla Karely Luje Tamayo');
    expect(img.getAttribute('width')).withContext('hero width').toBe('280');
    expect(img.getAttribute('height')).withContext('hero height').toBe('360');
    expect(img.getAttribute('fetchpriority')).withContext('hero fetchpriority').toBe('high');
    expect(img.getAttribute('decoding')).withContext('hero decoding').toBe('async');
    expect(img.getAttribute('loading')).withContext('hero must NOT be lazy').not.toBe('lazy');
  });

  it('about <img> who.webp must have width=280 height=360 loading=lazy decoding=async', () => {
    const img = findImgByAltSubstring('Darla Luje en consulta');
    expect(img.getAttribute('width')).toBe('280');
    expect(img.getAttribute('height')).toBe('360');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.getAttribute('decoding')).toBe('async');
  });

  it('testimonial <img>s must have width=64 height=64 loading=lazy decoding=async', () => {
    const imgs = Array.from(fixture.nativeElement.querySelectorAll('img')) as HTMLImageElement[];
    const testimonies = imgs.filter((i) => (i.getAttribute('alt') || '').match(/Mariana|Lucía|Familia Ríos/));
    expect(testimonies.length).withContext('expected 3 testimonial images').toBe(3);
    for (const t of testimonies) {
      expect(t.getAttribute('width')).withContext(`testimonial ${t.getAttribute('alt')} width`).toBe('64');
      expect(t.getAttribute('height')).withContext(`testimonial ${t.getAttribute('alt')} height`).toBe('64');
      expect(t.getAttribute('loading')).withContext(`testimonial ${t.getAttribute('alt')} loading`).toBe('lazy');
      expect(t.getAttribute('decoding')).withContext(`testimonial ${t.getAttribute('alt')} decoding`).toBe('async');
    }
  });

  it('WhatsApp <img> logo must have width=20 height=20 decoding=async', () => {
    const imgs = Array.from(fixture.nativeElement.querySelectorAll('img')) as HTMLImageElement[];
    const waLogos = imgs.filter((i) => (i.getAttribute('src') || '').includes('logowpp.webp'));
    expect(waLogos.length).withContext('expected 2 WhatsApp logos (hero + pkg-featured)').toBe(2);
    for (const wa of waLogos) {
      expect(wa.getAttribute('width')).withContext(`wa-logo width`).toBe('20');
      expect(wa.getAttribute('height')).withContext(`wa-logo height`).toBe('20');
      expect(wa.getAttribute('decoding')).withContext(`wa-logo decoding`).toBe('async');
      expect(wa.getAttribute('fetchpriority')).withContext(`wa-logo must NOT have fetchpriority`).toBeNull();
      expect(wa.getAttribute('loading')).withContext(`wa-logo must NOT be lazy`).not.toBe('lazy');
    }
  });
});
