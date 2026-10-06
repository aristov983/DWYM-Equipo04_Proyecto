import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NovedadDetallePage } from './novedad-detalle.page';

describe('NovedadDetallePage', () => {
  let component: NovedadDetallePage;
  let fixture: ComponentFixture<NovedadDetallePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NovedadDetallePage],
    }).compileComponents();

    fixture = TestBed.createComponent(NovedadDetallePage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
