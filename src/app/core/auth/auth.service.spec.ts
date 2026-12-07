import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [AuthService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('debe iniciar sin sesión activa', () => {
    expect(service.estaAutenticado()).toBe(false);
    expect(localStorage.length).toBe(0);
  });

  it('debe guardar el token y autenticar al usuario al hacer login', () => {
    service.login('admin@itsal.edu.mx', '12345678').subscribe((res) => {
      expect(res.data.token).toBe('token-falso-123');
      expect(service.estaAutenticado()).toBe(true);
      expect(Object.values(localStorage)).toContain('token-falso-123');
    });

    const req = httpMock.expectOne((r) => r.url.endsWith('/login'));
    expect(req.request.method).toBe('POST');
    req.flush({
      ok: true,
      data: {
        token: 'token-falso-123',
        user: { id: 1, name: 'Coordinador', email: 'admin@itsal.edu.mx' },
      },
    });
  });
});
