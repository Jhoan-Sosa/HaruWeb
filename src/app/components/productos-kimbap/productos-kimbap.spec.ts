import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductosKimbap } from './productos-kimbap';

describe('ProductosKimbap', () => {
  let component: ProductosKimbap;
  let fixture: ComponentFixture<ProductosKimbap>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductosKimbap],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductosKimbap);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
