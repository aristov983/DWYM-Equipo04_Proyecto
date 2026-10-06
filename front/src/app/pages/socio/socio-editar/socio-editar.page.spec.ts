import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SocioEditarPage } from './socio-editar.page';

describe('SocioEditarPage', () => {
  let component: SocioEditarPage;
  let fixture: ComponentFixture<SocioEditarPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SocioEditarPage],
    }).compileComponents();

    fixture = TestBed.createComponent(SocioEditarPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
