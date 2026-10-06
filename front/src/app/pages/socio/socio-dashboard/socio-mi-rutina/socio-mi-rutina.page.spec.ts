import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SocioMiRutinaPage } from './socio-mi-rutina.page';

describe('SocioMiRutinaPage', () => {
  let component: SocioMiRutinaPage;
  let fixture: ComponentFixture<SocioMiRutinaPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SocioMiRutinaPage],
    }).compileComponents();

    fixture = TestBed.createComponent(SocioMiRutinaPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
