import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminSociosPage } from './admin-socios.page';

describe('AdminSociosPage', () => {
  let component: AdminSociosPage;
  let fixture: ComponentFixture<AdminSociosPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminSociosPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminSociosPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
