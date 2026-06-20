import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileGerente } from './profile-gerente';

describe('ProfileGerente', () => {
  let component: ProfileGerente;
  let fixture: ComponentFixture<ProfileGerente>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileGerente],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileGerente);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
