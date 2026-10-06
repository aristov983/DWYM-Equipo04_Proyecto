import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EntrenadorRutinasAsignarPage } from './entrenador-rutinas-asignar.page';

describe('EntrenadorRutinasAsignarPage', () => {
  let component: EntrenadorRutinasAsignarPage;
  let fixture: ComponentFixture<EntrenadorRutinasAsignarPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EntrenadorRutinasAsignarPage],
    }).compileComponents();

    fixture = TestBed.createComponent(EntrenadorRutinasAsignarPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
