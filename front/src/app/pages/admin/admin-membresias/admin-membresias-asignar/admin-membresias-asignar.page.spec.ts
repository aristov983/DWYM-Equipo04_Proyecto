import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminMembresiasAsignarPage } from './admin-membresias-asignar.page';

describe('AdminMembresiasAsignarPage', () => {
  let component: AdminMembresiasAsignarPage;
  let fixture: ComponentFixture<AdminMembresiasAsignarPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminMembresiasAsignarPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminMembresiasAsignarPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
