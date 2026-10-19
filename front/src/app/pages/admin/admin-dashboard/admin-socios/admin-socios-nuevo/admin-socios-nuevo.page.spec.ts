import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminSociosNuevoPage } from './admin-socios-nuevo.page';

describe('AdminSociosNuevoPage', () => {
  let component: AdminSociosNuevoPage;
  let fixture: ComponentFixture<AdminSociosNuevoPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminSociosNuevoPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminSociosNuevoPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
