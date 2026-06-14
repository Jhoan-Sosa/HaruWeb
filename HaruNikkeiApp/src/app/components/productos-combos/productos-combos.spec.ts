import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductosCombos } from './productos-combos';

describe('ProductosCombos', () => {
  let component: ProductosCombos;
  let fixture: ComponentFixture<ProductosCombos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductosCombos],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductosCombos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
