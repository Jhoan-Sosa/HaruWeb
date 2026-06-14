import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductosPostres } from './productos-postres';

describe('ProductosPostres', () => {
  let component: ProductosPostres;
  let fixture: ComponentFixture<ProductosPostres>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductosPostres],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductosPostres);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
