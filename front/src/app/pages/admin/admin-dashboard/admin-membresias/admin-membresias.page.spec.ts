import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminMembresiasPage } from './admin-membresias.page';

describe('AdminMembresiasPage', () => {
  let component: AdminMembresiasPage;
  let fixture: ComponentFixture<AdminMembresiasPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminMembresiasPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminMembresiasPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
