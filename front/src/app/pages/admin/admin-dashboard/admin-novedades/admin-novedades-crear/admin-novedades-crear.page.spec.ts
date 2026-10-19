import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminNovedadesCrearPage } from './admin-novedades-crear.page';

describe('AdminNovedadesCrearPage', () => {
  let component: AdminNovedadesCrearPage;
  let fixture: ComponentFixture<AdminNovedadesCrearPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminNovedadesCrearPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminNovedadesCrearPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
