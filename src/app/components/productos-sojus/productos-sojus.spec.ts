import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductosSojus } from './productos-sojus';

describe('ProductosSojus', () => {
  let component: ProductosSojus;
  let fixture: ComponentFixture<ProductosSojus>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductosSojus],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductosSojus);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
