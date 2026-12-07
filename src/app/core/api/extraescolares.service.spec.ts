import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ExtraescolaresService } from './extraescolares.service';

describe('ExtraescolaresService', () => {
  let service: ExtraescolaresService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ExtraescolaresService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ExtraescolaresService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe consultar la lista de talleres mediante GET /talleres', () => {
    service.getTalleres().subscribe((res) => {
      expect(res.data.length).toBe(1);
      expect(res.data[0].nombre).toBe('Ajedrez');
    });

    const req = httpMock.expectOne((r) => r.url.endsWith('/talleres'));
    expect(req.request.method).toBe('GET');
    req.flush({
      ok: true,
      data: [{ id: 1, nombre: 'Ajedrez', categoria: 'Cultural', horario: 'Lunes 16:00', cupo_maximo: 20, instructor_id: 1 }],
    });
  });
});

