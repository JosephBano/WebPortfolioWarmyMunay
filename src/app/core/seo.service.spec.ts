import { TestBed } from '@angular/core/testing';
import { Title, Meta } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/common';
import { SeoService } from './seo.service';

describe('SeoService', () => {
  let service: SeoService;
  let titleService: Title;
  let metaService: Meta;
  let dom: Document;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        Title,
        Meta,
        { provide: DOCUMENT, useValue: document }
      ]
    });
    service = TestBed.inject(SeoService);
    titleService = TestBed.inject(Title);
    metaService = TestBed.inject(Meta);
    dom = TestBed.inject(DOCUMENT);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should update the document title', () => {
    service.setPage({ title: 'Test Title', description: 'Test Description' });
    expect(titleService.getTitle()).toBe('Test Title | Obstetra Darla Luje');
  });

  it('should set the meta description tag', () => {
    service.setPage({ title: 'Test Title', description: 'Test Description' });
    const tag = metaService.getTag('name="description"');
    expect(tag).toBeTruthy();
    expect(tag?.content).toBe('Test Description');
  });

  it('should set og:title and og:description properties', () => {
    service.setPage({ title: 'Test Title', description: 'Test Description' });
    const ogTitle = metaService.getTag('property="og:title"');
    const ogDesc = metaService.getTag('property="og:description"');
    expect(ogTitle).toBeTruthy();
    expect(ogTitle?.content).toBe('Test Title | Obstetra Darla Luje');
    expect(ogDesc).toBeTruthy();
    expect(ogDesc?.content).toBe('Test Description');
  });

  it('should set og:image if provided, or not break if not provided', () => {
    // With image
    service.setPage({ title: 'Test Title', description: 'Test Description', image: 'test.png' });
    let ogImage = metaService.getTag('property="og:image"');
    expect(ogImage?.content).toBe('test.png');

    // Without image
    service.setPage({ title: 'Test Title', description: 'Test Description' });
    ogImage = metaService.getTag('property="og:image"');
    expect(ogImage?.content).toBe('https://obs-darla-tamayo.netlify.app/shared/ginecologia_logo.webp');
  });
});
