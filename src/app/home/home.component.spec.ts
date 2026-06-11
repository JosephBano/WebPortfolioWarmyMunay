import { TestBed, ComponentFixture } from '@angular/core/testing';
import { HomeComponent } from './home.component';
import { SeoService } from '../core/seo.service';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { provideLottieOptions } from 'ngx-lottie';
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
        { provide: ActivatedRoute, useValue: { paramMap: of(new Map()) } },
        provideLottieOptions({ player: () => import('lottie-web') })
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
});
