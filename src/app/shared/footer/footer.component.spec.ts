import { TestBed, ComponentFixture } from '@angular/core/testing';
import { FooterComponent } from './footer.component';

describe('FooterComponent', () => {
  let component: FooterComponent;
  let fixture: ComponentFixture<FooterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FooterComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(FooterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Wave 1 — T0004: Footer must render a clean mailto link without Cloudflare email obfuscation.
  it('should render an <a> with href="mailto:darla.luje@gmail.com"', () => {
    const mailtoLink: HTMLAnchorElement | null = fixture.nativeElement.querySelector('a[href^="mailto:"]');

    expect(mailtoLink)
      .withContext('Footer must contain exactly one <a href="mailto:..."> link')
      .toBeTruthy();

    const href = mailtoLink!.getAttribute('href') ?? '';
    expect(href)
      .withContext(`Footer mailto href must be exactly 'mailto:darla.luje@gmail.com' (got '${href}')`)
      .toBe('mailto:darla.luje@gmail.com');
  });

  it('should display the email address as visible text', () => {
    const html: string = fixture.nativeElement.innerHTML;
    expect(html).toContain('darla.luje@gmail.com');
  });

  it('should not contain Cloudflare email-protection markers (class, attribute, or path)', () => {
    const html: string = fixture.nativeElement.innerHTML;
    expect(html).not.toContain('__cf_email__');
    expect(html).not.toContain('data-cfemail');
    expect(html).not.toContain('email-protection');
    expect(html).not.toContain('/cdn-cgi/l/email-protection');
  });
});
