import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EntrenadorRutinasDetallePage } from './entrenador-rutinas-detalle.page';

describe('EntrenadorRutinasDetallePage', () => {
  let component: EntrenadorRutinasDetallePage;
  let fixture: ComponentFixture<EntrenadorRutinasDetallePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EntrenadorRutinasDetallePage],
    }).compileComponents();

    fixture = TestBed.createComponent(EntrenadorRutinasDetallePage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
