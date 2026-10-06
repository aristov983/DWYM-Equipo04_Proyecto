import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminNoticiasEditarPage } from './admin-noticias-editar.page';

describe('AdminNoticiasEditarPage', () => {
  let component: AdminNoticiasEditarPage;
  let fixture: ComponentFixture<AdminNoticiasEditarPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminNoticiasEditarPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminNoticiasEditarPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
