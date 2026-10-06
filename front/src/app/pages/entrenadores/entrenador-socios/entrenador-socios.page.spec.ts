import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EntrenadorSociosPage } from './entrenador-socios.page';

describe('EntrenadorSociosPage', () => {
  let component: EntrenadorSociosPage;
  let fixture: ComponentFixture<EntrenadorSociosPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EntrenadorSociosPage],
    }).compileComponents();

    fixture = TestBed.createComponent(EntrenadorSociosPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
