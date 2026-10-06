import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NovedadesPage } from './novedades.page';

describe('NovedadesPage', () => {
  let component: NovedadesPage;
  let fixture: ComponentFixture<NovedadesPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NovedadesPage],
    }).compileComponents();

    fixture = TestBed.createComponent(NovedadesPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
