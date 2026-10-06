import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminNoticiasCrearPage } from './admin-noticias-crear.page';

describe('AdminNoticiasCrearPage', () => {
  let component: AdminNoticiasCrearPage;
  let fixture: ComponentFixture<AdminNoticiasCrearPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminNoticiasCrearPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminNoticiasCrearPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
