import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductosBebidasfrias } from './productos-bebidasfrias';

describe('ProductosBebidasfrias', () => {
  let component: ProductosBebidasfrias;
  let fixture: ComponentFixture<ProductosBebidasfrias>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductosBebidasfrias],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductosBebidasfrias);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
