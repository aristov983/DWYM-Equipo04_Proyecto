import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NovedadesLista } from './novedades.lista';

describe('NovedadesLista', () => {
  let component: NovedadesLista;
  let fixture: ComponentFixture<NovedadesLista>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NovedadesLista],
    }).compileComponents();

    fixture = TestBed.createComponent(NovedadesLista);
    // input.required: sin esto el componente no puede renderizar
    fixture.componentRef.setInput('novedades', []);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
