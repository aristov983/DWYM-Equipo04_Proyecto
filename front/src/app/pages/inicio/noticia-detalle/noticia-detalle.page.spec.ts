import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoticiaDetallePage } from './noticia-detalle.page';

describe('NoticiaDetallePage', () => {
  let component: NoticiaDetallePage;
  let fixture: ComponentFixture<NoticiaDetallePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NoticiaDetallePage],
    }).compileComponents();

    fixture = TestBed.createComponent(NoticiaDetallePage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
