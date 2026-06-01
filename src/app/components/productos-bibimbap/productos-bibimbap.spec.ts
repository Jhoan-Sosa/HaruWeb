import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductosBibimbap } from './productos-bibimbap';

describe('ProductosBibimbap', () => {
  let component: ProductosBibimbap;
  let fixture: ComponentFixture<ProductosBibimbap>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductosBibimbap],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductosBibimbap);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
