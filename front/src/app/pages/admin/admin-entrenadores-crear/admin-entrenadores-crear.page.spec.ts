import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminEntrenadoresCrearPage } from './admin-entrenadores-crear.page';

describe('AdminEntrenadoresCrearPage', () => {
  let component: AdminEntrenadoresCrearPage;
  let fixture: ComponentFixture<AdminEntrenadoresCrearPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminEntrenadoresCrearPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminEntrenadoresCrearPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
