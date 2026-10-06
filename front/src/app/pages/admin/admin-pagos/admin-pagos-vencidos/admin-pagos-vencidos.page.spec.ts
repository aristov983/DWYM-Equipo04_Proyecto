import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminPagosVencidosPage } from './admin-pagos-vencidos.page';

describe('AdminPagosVencidosPage', () => {
  let component: AdminPagosVencidosPage;
  let fixture: ComponentFixture<AdminPagosVencidosPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPagosVencidosPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminPagosVencidosPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
