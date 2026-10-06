import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { InicioPage } from './inicio.page';

describe('InicioPage', () => {
  let component: InicioPage;
  let fixture: ComponentFixture<InicioPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InicioPage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(InicioPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the main sections and the news detail button', () => {
    fixture.detectChanges();
    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ) as HTMLButtonElement[];

    expect(buttons.map((button) => button.textContent?.trim())).toEqual([
      'Detalle de novedad',
      'Autenticación',
      'Administración',
      'Portal socio',
      'Portal entrenador',
    ]);
  });

  it('should show only links for the selected section', () => {
    fixture.detectChanges();
    const buttons = fixture.nativeElement.querySelectorAll('button');
    buttons[2].click();
    fixture.detectChanges();

    const adminLinks = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ) as HTMLButtonElement[];

    expect(
      adminLinks.some((button) => button.textContent?.trim() === 'Dashboard'),
    ).toBe(true);
    expect(
      adminLinks.some((button) => button.textContent?.trim() === 'Iniciar sesión'),
    ).toBe(false);
  });
});
