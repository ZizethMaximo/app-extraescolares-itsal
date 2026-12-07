import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  AlertController,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { createOutline, trashOutline } from 'ionicons/icons';

import { ExtraescolaresService } from '../../core/api/extraescolares.service';
import { Alumno, Instructor } from '../../core/models/extraescolares.models';

@Component({
  selector: 'app-alumnos',
  templateUrl: './alumnos.page.html',
  styleUrls: ['./alumnos.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonTitle,
    IonContent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonItem,
    IonInput,
    IonButton,
    IonIcon,
    IonList,
    IonBadge,
  ],
})
export class AlumnosPage implements OnInit {
  private readonly api = inject(ExtraescolaresService);
  private readonly toastCtrl = inject(ToastController);
  private readonly alertCtrl = inject(AlertController);

  vista = 'alumnos';

  readonly alumnos = signal<Alumno[]>([]);
  readonly instructores = signal<Instructor[]>([]);
  readonly editandoAlumnoId = signal<number | null>(null);
  readonly editandoInstructorId = signal<number | null>(null);

  nuevoAlumno = {
    numero_control: '',
    nombre: '',
    carrera: '',
    semestre: 1,
  };

  nuevoInstructor = {
    nombre: '',
    especialidad: '',
    telefono: '',
  };

  constructor() {
    addIcons({ createOutline, trashOutline });
  }

  ngOnInit(): void {
    this.cargarDatos();
  }

  ionViewWillEnter(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.api.getAlumnos().subscribe((res) => this.alumnos.set(res.data));
    this.api.getInstructores().subscribe((res) => this.instructores.set(res.data));
  }

  editarAlumno(alumno: Alumno): void {
    this.editandoAlumnoId.set(alumno.id);
    this.nuevoAlumno = {
      numero_control: alumno.numero_control,
      nombre: alumno.nombre,
      carrera: alumno.carrera,
      semestre: Number(alumno.semestre),
    };
  }

  cancelarEdicionAlumno(): void {
    this.editandoAlumnoId.set(null);
    this.nuevoAlumno = {
      numero_control: '',
      nombre: '',
      carrera: '',
      semestre: 1,
    };
  }

  guardarAlumno(): void {
    if (
      !this.nuevoAlumno.numero_control.trim() ||
      !this.nuevoAlumno.nombre.trim() ||
      !this.nuevoAlumno.carrera.trim()
    ) {
      this.mostrarToast('Completa número de control, nombre y carrera.', 'danger');
      return;
    }

    const sem = Number(this.nuevoAlumno.semestre);
    if (!Number.isInteger(sem) || sem < 1 || sem > 14) {
      this.mostrarToast('El semestre debe ser un número entero entre 1 y 14.', 'danger');
      return;
    }

    const payload = { ...this.nuevoAlumno, semestre: sem };
    const idEditando = this.editandoAlumnoId();
    const peticion$ = idEditando
      ? this.api.actualizarAlumno(idEditando, payload)
      : this.api.crearAlumno(payload);

    peticion$.subscribe({
      next: (res) => {
        this.mostrarToast(
          res.message || (idEditando ? 'Alumno actualizado correctamente' : 'Alumno registrado correctamente'),
          'success'
        );
        this.cancelarEdicionAlumno();
        this.cargarDatos();
      },
      error: (err) => {
        this.mostrarToast(
          err?.error?.message || 'Error al guardar (revisa que el número de control no esté repetido).',
          'danger'
        );
      },
    });
  }

  async confirmarEliminarAlumno(alumno: Alumno): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar alumno',
      message: `¿Seguro que deseas eliminar a ${alumno.nombre} (${alumno.numero_control})?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.api.eliminarAlumno(alumno.id).subscribe({
              next: (res) => {
                if (this.editandoAlumnoId() === alumno.id) {
                  this.cancelarEdicionAlumno();
                }
                this.mostrarToast(res.message || 'Alumno eliminado', 'success');
                this.cargarDatos();
              },
              error: (err) => {
                this.mostrarToast(err?.error?.message || 'No se pudo eliminar el alumno.', 'danger');
              },
            });
          },
        },
      ],
    });
    await alert.present();
  }

  editarInstructor(instructor: Instructor): void {
    this.editandoInstructorId.set(instructor.id);
    this.nuevoInstructor = {
      nombre: instructor.nombre,
      especialidad: instructor.especialidad,
      telefono: instructor.telefono || '',
    };
  }

  cancelarEdicionInstructor(): void {
    this.editandoInstructorId.set(null);
    this.nuevoInstructor = {
      nombre: '',
      especialidad: '',
      telefono: '',
    };
  }

  guardarInstructor(): void {
    if (!this.nuevoInstructor.nombre.trim() || !this.nuevoInstructor.especialidad.trim()) {
      this.mostrarToast('Completa el nombre y la especialidad del instructor.', 'danger');
      return;
    }

    const idEditando = this.editandoInstructorId();
    const peticion$ = idEditando
      ? this.api.actualizarInstructor(idEditando, this.nuevoInstructor)
      : this.api.crearInstructor(this.nuevoInstructor);

    peticion$.subscribe({
      next: (res) => {
        this.mostrarToast(
          res.message || (idEditando ? 'Instructor actualizado correctamente' : 'Instructor registrado correctamente'),
          'success'
        );
        this.cancelarEdicionInstructor();
        this.cargarDatos();
      },
      error: (err) => {
        this.mostrarToast(err?.error?.message || 'No se pudo guardar el instructor.', 'danger');
      },
    });
  }

  async confirmarEliminarInstructor(instructor: Instructor): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar instructor',
      message: `¿Seguro que deseas eliminar a ${instructor.nombre}?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.api.eliminarInstructor(instructor.id).subscribe({
              next: (res) => {
                if (this.editandoInstructorId() === instructor.id) {
                  this.cancelarEdicionInstructor();
                }
                this.mostrarToast(res.message || 'Instructor eliminado', 'success');
                this.cargarDatos();
              },
              error: (err) => {
                this.mostrarToast(err?.error?.message || 'No se pudo eliminar el instructor.', 'danger');
              },
            });
          },
        },
      ],
    });
    await alert.present();
  }

  private async mostrarToast(message: string, color: 'success' | 'danger'): Promise<void> {
    const toast = await this.toastCtrl.create({
      message,
      color,
      duration: 3000,
      position: 'bottom',
    });
    await toast.present();
  }
}
