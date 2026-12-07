import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Alumno,
  ApiResponse,
  Aviso,
  ConstanciaCredito,
  Instructor,
  Taller,
} from '../models/extraescolares.models';

@Injectable({ providedIn: 'root' })
export class ExtraescolaresService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  // --- INSTRUCTORES Y TALLERES (Relación 1:N) ---
  getInstructores(): Observable<ApiResponse<Instructor[]>> {
    return this.http.get<ApiResponse<Instructor[]>>(`${this.apiUrl}/instructores`);
  }
  crearInstructor(datos: Partial<Instructor>): Observable<ApiResponse<Instructor>> {
    return this.http.post<ApiResponse<Instructor>>(`${this.apiUrl}/instructores`, datos);
  }

  eliminarInstructor(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/instructores/${id}`);
  }

  getTalleres(): Observable<ApiResponse<Taller[]>> {
    return this.http.get<ApiResponse<Taller[]>>(`${this.apiUrl}/talleres`);
  }

  crearTaller(datos: Partial<Taller>): Observable<ApiResponse<Taller>> {
    return this.http.post<ApiResponse<Taller>>(`${this.apiUrl}/talleres`, datos);
  }

  eliminarTaller(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/talleres/${id}`);
  }

  // --- INSCRIPCIONES A TALLERES (Relación N:M - Tabla Pivote) ---
  inscribirAlumno(tallerId: number, alumnoId: number, periodo = '2026-2'): Observable<ApiResponse<Taller>> {
    return this.http.post<ApiResponse<Taller>>(`${this.apiUrl}/talleres/${tallerId}/inscribir`, {
      alumno_id: alumnoId,
      periodo,
    });
  }

  bajaAlumno(tallerId: number, alumnoId: number): Observable<ApiResponse<Taller>> {
    return this.http.delete<ApiResponse<Taller>>(`${this.apiUrl}/talleres/${tallerId}/alumnos/${alumnoId}`);
  }

  // --- ALUMNOS Y CONSTANCIAS DE CRÉDITO (Relación 1:1) ---
  getAlumnos(): Observable<ApiResponse<Alumno[]>> {
    return this.http.get<ApiResponse<Alumno[]>>(`${this.apiUrl}/alumnos`);
  }

  crearAlumno(datos: Partial<Alumno>): Observable<ApiResponse<Alumno>> {
    return this.http.post<ApiResponse<Alumno>>(`${this.apiUrl}/alumnos`, datos);
  }

  eliminarAlumno(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/alumnos/${id}`);
  }

  getConstancias(): Observable<ApiResponse<ConstanciaCredito[]>> {
    return this.http.get<ApiResponse<ConstanciaCredito[]>>(`${this.apiUrl}/constancias`);
  }

  emitirConstancia(datos: Partial<ConstanciaCredito>): Observable<ApiResponse<ConstanciaCredito>> {
    return this.http.post<ApiResponse<ConstanciaCredito>>(`${this.apiUrl}/constancias`, datos);
  }

  eliminarConstancia(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/constancias/${id}`);
  }

  // --- AVISOS DEL COORDINADOR (Relación 1:N con User autenticado) ---
  getAvisos(): Observable<ApiResponse<Aviso[]>> {
    return this.http.get<ApiResponse<Aviso[]>>(`${this.apiUrl}/avisos`);
  }

  crearAviso(datos: { titulo: string; mensaje: string; importante: boolean }): Observable<ApiResponse<Aviso>> {
    return this.http.post<ApiResponse<Aviso>>(`${this.apiUrl}/avisos`, datos);
  }

  eliminarAviso(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/avisos/${id}`);
  }

    actualizarAlumno(id: number, datos: Partial<Alumno>): Observable<ApiResponse<Alumno>> {
    return this.http.put<ApiResponse<Alumno>>(`${this.apiUrl}/alumnos/${id}`, datos);
  }

  actualizarInstructor(id: number, datos: Partial<Instructor>): Observable<ApiResponse<Instructor>> {
    return this.http.put<ApiResponse<Instructor>>(`${this.apiUrl}/instructores/${id}`, datos);
  }

  actualizarTaller(id: number, datos: Partial<Taller>): Observable<ApiResponse<Taller>> {
    return this.http.put<ApiResponse<Taller>>(`${this.apiUrl}/talleres/${id}`, datos);
  }

  actualizarConstancia(id: number, datos: Partial<ConstanciaCredito>): Observable<ApiResponse<ConstanciaCredito>> {
    return this.http.put<ApiResponse<ConstanciaCredito>>(`${this.apiUrl}/constancias/${id}`, datos);
  }

  actualizarAviso(id: number, datos: { titulo: string; mensaje: string; importante: boolean }): Observable<ApiResponse<Aviso>> {
    return this.http.put<ApiResponse<Aviso>>(`${this.apiUrl}/avisos/${id}`, datos);
  }

}
