import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminMembresiasCrearPage } from './admin-membresias-crear.page';

describe('AdminMembresiasCrearPage', () => {
  let component: AdminMembresiasCrearPage;
  let fixture: ComponentFixture<AdminMembresiasCrearPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminMembresiasCrearPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminMembresiasCrearPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
