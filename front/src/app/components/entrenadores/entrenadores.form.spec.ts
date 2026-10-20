import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EntrenadoresForm } from './entrenadores.form';

describe('EntrenadoresForm', () => {
  let component: EntrenadoresForm;
  let fixture: ComponentFixture<EntrenadoresForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EntrenadoresForm],
    }).compileComponents();

    fixture = TestBed.createComponent(EntrenadoresForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
