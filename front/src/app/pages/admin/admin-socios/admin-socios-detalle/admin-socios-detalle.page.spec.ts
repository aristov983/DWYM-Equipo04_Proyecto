import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminSociosDetallePage } from './admin-socios-detalle.page';

describe('AdminSociosDetallePage', () => {
  let component: AdminSociosDetallePage;
  let fixture: ComponentFixture<AdminSociosDetallePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminSociosDetallePage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminSociosDetallePage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
