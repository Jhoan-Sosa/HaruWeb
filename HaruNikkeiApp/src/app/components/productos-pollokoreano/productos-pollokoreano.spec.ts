import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductosPollokoreano } from './productos-pollokoreano';

describe('ProductosPollokoreano', () => {
  let component: ProductosPollokoreano;
  let fixture: ComponentFixture<ProductosPollokoreano>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductosPollokoreano],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductosPollokoreano);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
