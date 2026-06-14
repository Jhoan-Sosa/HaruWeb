import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductosJjajangmyeon } from './productos-jjajangmyeon';

describe('ProductosJjajangmyeon', () => {
  let component: ProductosJjajangmyeon;
  let fixture: ComponentFixture<ProductosJjajangmyeon>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductosJjajangmyeon],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductosJjajangmyeon);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
