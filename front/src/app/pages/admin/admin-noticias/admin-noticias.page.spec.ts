import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminNoticiasPage } from './admin-noticias.page';

describe('AdminNoticiasPage', () => {
  let component: AdminNoticiasPage;
  let fixture: ComponentFixture<AdminNoticiasPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminNoticiasPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminNoticiasPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
