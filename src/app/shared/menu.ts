export interface OpcionMenu {
  titulo: string;
  descripcion: string;
  url: string;
  icono: string;
}

export const OPCIONES_MENU: OpcionMenu[] = [
  {
    titulo: 'Inicio',
    descripcion: 'Panel principal',
    url: '/home',
    icono: 'home-outline',
  },
  {
    titulo: 'Talleres',
    descripcion: 'Oferta de talleres (1:N) e inscripciones (N:M)',
    url: '/talleres',
    icono: 'school-outline',
  },
  {
    titulo: 'Constancias',
    descripcion: 'Liberación única de crédito (1:1)',
    url: '/constancias',
    icono: 'ribbon-outline',
  },
  {
    titulo: 'Avisos',
    descripcion: 'Comunicados del coordinador (1:N)',
    url: '/avisos',
    icono: 'megaphone-outline',
  },
  {
    titulo: 'Alumnos e Instructores',
    descripcion: 'Alta y consulta del padrón escolar',
    url: '/alumnos',
    icono: 'people-outline',
  },
];
