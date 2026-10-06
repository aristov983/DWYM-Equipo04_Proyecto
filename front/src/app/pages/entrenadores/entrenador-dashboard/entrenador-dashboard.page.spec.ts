import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EntrenadorDashboardPage } from './entrenador-dashboard.page';

describe('EntrenadorDashboardPage', () => {
  let component: EntrenadorDashboardPage;
  let fixture: ComponentFixture<EntrenadorDashboardPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EntrenadorDashboardPage],
    }).compileComponents();

    fixture = TestBed.createComponent(EntrenadorDashboardPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
