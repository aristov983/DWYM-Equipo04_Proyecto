import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NovedadesForm } from './novedades.form';

describe('NovedadesForm', () => {
  let component: NovedadesForm;
  let fixture: ComponentFixture<NovedadesForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NovedadesForm],
    }).compileComponents();

    fixture = TestBed.createComponent(NovedadesForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
