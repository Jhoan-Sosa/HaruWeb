import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductosJjigae } from './productos-jjigae';

describe('ProductosJjigae', () => {
  let component: ProductosJjigae;
  let fixture: ComponentFixture<ProductosJjigae>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductosJjigae],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductosJjigae);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
