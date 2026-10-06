import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SocioDashboardPage } from './socio-dashboard.page';

describe('SocioDashboardPage', () => {
  let component: SocioDashboardPage;
  let fixture: ComponentFixture<SocioDashboardPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SocioDashboardPage],
    }).compileComponents();

    fixture = TestBed.createComponent(SocioDashboardPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
