import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminEntrenadoresDetallePage } from './admin-entrenadores-detalle.page';

describe('AdminEntrenadoresDetallePage', () => {
  let component: AdminEntrenadoresDetallePage;
  let fixture: ComponentFixture<AdminEntrenadoresDetallePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminEntrenadoresDetallePage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminEntrenadoresDetallePage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
