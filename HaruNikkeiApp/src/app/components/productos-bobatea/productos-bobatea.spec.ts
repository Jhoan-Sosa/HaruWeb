import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductosBobatea } from './productos-bobatea';

describe('ProductosBobatea', () => {
  let component: ProductosBobatea;
  let fixture: ComponentFixture<ProductosBobatea>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductosBobatea],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductosBobatea);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
