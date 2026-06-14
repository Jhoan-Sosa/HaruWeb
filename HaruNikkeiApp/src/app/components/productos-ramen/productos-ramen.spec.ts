import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductosRamen } from './productos-ramen';

describe('ProductosRamen', () => {
  let component: ProductosRamen;
  let fixture: ComponentFixture<ProductosRamen>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductosRamen],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductosRamen);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
