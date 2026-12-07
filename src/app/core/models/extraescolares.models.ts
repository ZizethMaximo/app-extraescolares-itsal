export interface ApiResponse<T> {
  ok: boolean;
  message?: string;
  data: T;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
}

export interface LoginResponseData {
  token: string;
  user: AuthUser;
}

export interface Instructor {
  id: number;
  nombre: string;
  especialidad: string;
  telefono: string | null;
}

export interface ConstanciaCredito {
  id: number;
  folio: string;
  fecha_emision: string;
  desempeno: 'Excelente' | 'Notable' | 'Bueno' | 'Suficiente';
  alumno_id: number;
  alumno?: Alumno;
}

export interface Alumno {
  id: number;
  numero_control: string;
  nombre: string;
  carrera: string;
  semestre: number;
  // Relación 1:1 (Laravel convierte constanciaCredito a snake_case en JSON)
  constancia_credito?: ConstanciaCredito | null;
  // Relación N:M (datos extra de la tabla pivote alumno_taller)
  pivot?: {
    periodo: string;
  };
}

export interface Taller {
  id: number;
  nombre: string;
  categoria: 'Deportivo' | 'Cultural' | 'Civico';
  horario: string;
  cupo_maximo: number;
  instructor_id: number;
  // Relación 1:N
  instructor?: Instructor;
  // Relación N:M
  alumnos?: Alumno[];
}

export interface Aviso {
  id: number;
  titulo: string;
  mensaje: string;
  importante: boolean;
  user_id?: number;
  user?: { id: number; name: string; email: string };
  autor?: { id: number; name: string; email: string };
  created_at?: string;
  // Relación 1:N con el usuario que inició sesión
  coordinador?: AuthUser;
}
