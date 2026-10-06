import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SocioPerfilPage } from './socio-perfil.page';

describe('SocioPerfilPage', () => {
  let component: SocioPerfilPage;
  let fixture: ComponentFixture<SocioPerfilPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SocioPerfilPage],
    }).compileComponents();

    fixture = TestBed.createComponent(SocioPerfilPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
