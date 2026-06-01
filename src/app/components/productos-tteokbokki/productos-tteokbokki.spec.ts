import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductosTteokbokki } from './productos-tteokbokki';

describe('ProductosTteokbokki', () => {
  let component: ProductosTteokbokki;
  let fixture: ComponentFixture<ProductosTteokbokki>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductosTteokbokki],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductosTteokbokki);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
