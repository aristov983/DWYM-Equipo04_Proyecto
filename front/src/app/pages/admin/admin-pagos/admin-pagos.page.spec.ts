import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminPagosPage } from './admin-pagos.page';

describe('AdminPagosPage', () => {
  let component: AdminPagosPage;
  let fixture: ComponentFixture<AdminPagosPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPagosPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminPagosPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
