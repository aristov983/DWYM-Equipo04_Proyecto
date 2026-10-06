import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminNovedadesPage } from './admin-novedades.page';

describe('AdminNovedadesPage', () => {
  let component: AdminNovedadesPage;
  let fixture: ComponentFixture<AdminNovedadesPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminNovedadesPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminNovedadesPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
