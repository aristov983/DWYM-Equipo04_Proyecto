import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EntrenadorRutinasPage } from './entrenador-rutinas.page';

describe('EntrenadorRutinasPage', () => {
  let component: EntrenadorRutinasPage;
  let fixture: ComponentFixture<EntrenadorRutinasPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EntrenadorRutinasPage],
    }).compileComponents();

    fixture = TestBed.createComponent(EntrenadorRutinasPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
