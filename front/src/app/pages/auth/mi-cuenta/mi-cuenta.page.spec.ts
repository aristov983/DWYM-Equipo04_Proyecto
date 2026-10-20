import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MiCuentaPage } from './mi-cuenta.page';

describe('MiCuentaPage', () => {
  let component: MiCuentaPage;
  let fixture: ComponentFixture<MiCuentaPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MiCuentaPage],
    }).compileComponents();

    fixture = TestBed.createComponent(MiCuentaPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
