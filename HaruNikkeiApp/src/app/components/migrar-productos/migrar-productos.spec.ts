import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MigrarProductos } from './migrar-productos';

describe('MigrarProductos', () => {
  let component: MigrarProductos;
  let fixture: ComponentFixture<MigrarProductos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MigrarProductos],
    }).compileComponents();

    fixture = TestBed.createComponent(MigrarProductos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
