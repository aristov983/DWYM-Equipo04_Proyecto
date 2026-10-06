import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SocioPagosPage } from './socio-pagos.page';

describe('SocioPagosPage', () => {
  let component: SocioPagosPage;
  let fixture: ComponentFixture<SocioPagosPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SocioPagosPage],
    }).compileComponents();

    fixture = TestBed.createComponent(SocioPagosPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
