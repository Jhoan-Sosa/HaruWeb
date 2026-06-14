import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductosJeon } from './productos-jeon';

describe('ProductosJeon', () => {
  let component: ProductosJeon;
  let fixture: ComponentFixture<ProductosJeon>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductosJeon],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductosJeon);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
