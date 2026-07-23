import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TopbarComponent } from './topbar.component';

describe('TopbarComponent', () => {
  let component: TopbarComponent;
  let fixture: ComponentFixture<TopbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TopbarComponent],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(TopbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Wave 1 — T0003: Topbar logo must use a relative src (no absolute domain).
  it('should render the logo with the relative src "shared/ginecologia_logo.webp"', () => {
    const img: HTMLImageElement | null = fixture.nativeElement.querySelector('a.brand img');

    expect(img)
      .withContext('Topbar brand <img> must exist inside a.brand')
      .toBeTruthy();

    const src = img!.getAttribute('src') ?? '';
    expect(src)
      .withContext(`Logo src must be exactly 'shared/ginecologia_logo.webp' (got '${src}')`)
      .toBe('shared/ginecologia_logo.webp');
  });

  it('should not render the logo with an absolute domain URL', () => {
    const img: HTMLImageElement | null = fixture.nativeElement.querySelector('a.brand img');
    expect(img).toBeTruthy();
    const src = img!.getAttribute('src') || '';
    expect(src.includes('obs-darla-tamayo.netlify.app'))
      .withContext(`Logo src must not contain absolute domain URL (got '${src}')`)
      .toBeFalse();
  });

  // Wave 2 — T0012: topbar logo must carry intrinsic size + async decoding
  it('should render the logo with width=44 height=44 decoding=async', () => {
    const img: HTMLImageElement | null = fixture.nativeElement.querySelector('a.brand img');
    expect(img).toBeTruthy();
    expect(img!.getAttribute('width')).withContext('topbar logo width').toBe('44');
    expect(img!.getAttribute('height')).withContext('topbar logo height').toBe('44');
    expect(img!.getAttribute('decoding')).withContext('topbar logo decoding').toBe('async');
  });
});
