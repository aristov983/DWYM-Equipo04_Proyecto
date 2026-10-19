import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminNovedadesEditarPage } from './admin-novedades-editar.page';

describe('AdminNovedadesEditarPage', () => {
  let component: AdminNovedadesEditarPage;
  let fixture: ComponentFixture<AdminNovedadesEditarPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminNovedadesEditarPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminNovedadesEditarPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
