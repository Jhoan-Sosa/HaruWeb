import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MigrarCatalogos } from './migrar-catalogos';

describe('MigrarCatalogos', () => {
  let component: MigrarCatalogos;
  let fixture: ComponentFixture<MigrarCatalogos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MigrarCatalogos],
    }).compileComponents();

    fixture = TestBed.createComponent(MigrarCatalogos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
