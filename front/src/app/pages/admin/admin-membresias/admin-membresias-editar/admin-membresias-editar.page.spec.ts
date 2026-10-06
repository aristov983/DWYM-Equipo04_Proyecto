import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminMembresiasEditarPage } from './admin-membresias-editar.page';

describe('AdminMembresiasEditarPage', () => {
  let component: AdminMembresiasEditarPage;
  let fixture: ComponentFixture<AdminMembresiasEditarPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminMembresiasEditarPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminMembresiasEditarPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
