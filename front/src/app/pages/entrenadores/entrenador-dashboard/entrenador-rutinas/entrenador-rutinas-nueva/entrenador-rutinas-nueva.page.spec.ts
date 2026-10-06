import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EntrenadorRutinasNuevaPage } from './entrenador-rutinas-nueva.page';

describe('EntrenadorRutinasNuevaPage', () => {
  let component: EntrenadorRutinasNuevaPage;
  let fixture: ComponentFixture<EntrenadorRutinasNuevaPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EntrenadorRutinasNuevaPage],
    }).compileComponents();

    fixture = TestBed.createComponent(EntrenadorRutinasNuevaPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
