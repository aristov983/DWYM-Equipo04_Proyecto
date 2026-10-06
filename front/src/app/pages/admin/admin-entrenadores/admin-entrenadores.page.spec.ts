import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminEntrenadoresPage } from './admin-entrenadores.page';

describe('AdminEntrenadoresPage', () => {
  let component: AdminEntrenadoresPage;
  let fixture: ComponentFixture<AdminEntrenadoresPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminEntrenadoresPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminEntrenadoresPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
