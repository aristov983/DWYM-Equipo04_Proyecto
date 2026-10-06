import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EntrenadorSociosDetallePage } from './entrenador-socios-detalle.page';

describe('EntrenadorSociosDetallePage', () => {
  let component: EntrenadorSociosDetallePage;
  let fixture: ComponentFixture<EntrenadorSociosDetallePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EntrenadorSociosDetallePage],
    }).compileComponents();

    fixture = TestBed.createComponent(EntrenadorSociosDetallePage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
