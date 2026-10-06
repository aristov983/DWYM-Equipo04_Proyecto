import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminPagosRegistrarPage } from './admin-pagos-registrar.page';

describe('AdminPagosRegistrarPage', () => {
  let component: AdminPagosRegistrarPage;
  let fixture: ComponentFixture<AdminPagosRegistrarPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPagosRegistrarPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminPagosRegistrarPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
