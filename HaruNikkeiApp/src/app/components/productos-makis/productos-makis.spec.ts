import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductosMakis } from './productos-makis';

describe('ProductosMakis', () => {
  let component: ProductosMakis;
  let fixture: ComponentFixture<ProductosMakis>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductosMakis],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductosMakis);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
