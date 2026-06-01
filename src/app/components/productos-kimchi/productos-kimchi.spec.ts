import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductosKimchi } from './productos-kimchi';

describe('ProductosKimchi', () => {
  let component: ProductosKimchi;
  let fixture: ComponentFixture<ProductosKimchi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductosKimchi],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductosKimchi);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
