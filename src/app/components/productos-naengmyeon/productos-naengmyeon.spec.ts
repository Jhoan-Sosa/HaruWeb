import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductosNaengmyeon } from './productos-naengmyeon';

describe('ProductosNaengmyeon', () => {
  let component: ProductosNaengmyeon;
  let fixture: ComponentFixture<ProductosNaengmyeon>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductosNaengmyeon],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductosNaengmyeon);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
