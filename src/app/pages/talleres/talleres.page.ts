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
  IonChip,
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
  IonSelect,
  IonSelectOption,
  IonText,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { closeCircle, createOutline, trashOutline } from 'ionicons/icons';

import { ExtraescolaresService } from '../../core/api/extraescolares.service';
import { Alumno, Instructor, Taller } from '../../core/models/extraescolares.models';

@Component({
  selector: 'app-talleres',
  templateUrl: './talleres.page.html',
  styleUrls: ['./talleres.page.scss'],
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
    IonSelect,
    IonSelectOption,
    IonButton,
    IonIcon,
    IonList,
    IonBadge,
    IonChip,
    IonText,
  ],
})
export class TalleresPage implements OnInit {
  private readonly api = inject(ExtraescolaresService);
  private readonly toastCtrl = inject(ToastController);
  private readonly alertCtrl = inject(AlertController);

  vista = 'oferta';

  readonly talleres = signal<Taller[]>([]);
  readonly instructores = signal<Instructor[]>([]);
  readonly alumnos = signal<Alumno[]>([]);
  readonly editandoTallerId = signal<number | null>(null);

  nuevoTaller = {
    nombre: '',
    categoria: 'Deportivo' as 'Deportivo' | 'Cultural' | 'Civico',
    horario: '',
    cupo_maximo: 25,
    instructor_id: 0,
  };

  inscripcion = {
    taller_id: 0,
    alumno_id: 0,
    periodo: '2026-2',
  };

  constructor() {
    addIcons({ createOutline, trashOutline, closeCircle });
  }

  ngOnInit(): void {
    this.cargarDatos();
  }

  ionViewWillEnter(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.api.getTalleres().subscribe((res) => this.talleres.set(res.data));
    this.api.getInstructores().subscribe((res) => this.instructores.set(res.data));
    this.api.getAlumnos().subscribe((res) => this.alumnos.set(res.data));
  }

  editarTaller(taller: Taller): void {
    this.editandoTallerId.set(taller.id);
    this.nuevoTaller = {
      nombre: taller.nombre,
      categoria: (taller.categoria as 'Deportivo' | 'Cultural' | 'Civico') || 'Deportivo',
      horario: taller.horario,
      cupo_maximo: Number(taller.cupo_maximo),
      instructor_id: Number(taller.instructor_id || taller.instructor?.id || 0),
    };
    this.vista = 'nuevo';
  }

  cancelarEdicionTaller(): void {
    this.editandoTallerId.set(null);
    this.nuevoTaller = {
      nombre: '',
      categoria: 'Deportivo',
      horario: '',
      cupo_maximo: 25,
      instructor_id: 0,
    };
    this.vista = 'oferta';
  }

  guardarTaller(): void {
    if (!this.nuevoTaller.nombre.trim() || !this.nuevoTaller.horario.trim() || !this.nuevoTaller.instructor_id) {
      this.mostrarToast('Completa nombre, horario y selecciona un instructor.', 'danger');
      return;
    }

    const cupo = Number(this.nuevoTaller.cupo_maximo);
    if (!Number.isInteger(cupo) || cupo < 1 || cupo > 100) {
      this.mostrarToast('El cupo máximo debe estar entre 1 y 100.', 'danger');
      return;
    }

    const payload = { ...this.nuevoTaller, cupo_maximo: cupo };
    const idEditando = this.editandoTallerId();
    const peticion$ = idEditando
      ? this.api.actualizarTaller(idEditando, payload)
      : this.api.crearTaller(payload);

    peticion$.subscribe({
      next: (res) => {
        this.mostrarToast(
          res.message || (idEditando ? 'Taller actualizado correctamente' : 'Taller creado correctamente'),
          'success'
        );
        this.cancelarEdicionTaller();
        this.cargarDatos();
      },
      error: (err) => {
        this.mostrarToast(err?.error?.message || 'No se pudo guardar el taller.', 'danger');
      },
    });
  }

  inscribirAlumno(): void {
    if (!this.inscripcion.taller_id || !this.inscripcion.alumno_id) {
      this.mostrarToast('Selecciona tanto el taller como el alumno.', 'danger');
      return;
    }

    this.api
      .inscribirAlumno(
        this.inscripcion.taller_id,
        this.inscripcion.alumno_id,
        this.inscripcion.periodo.trim() || '2026-2'
      )
      .subscribe({
        next: (res) => {
          this.mostrarToast(res.message || 'Alumno inscrito al taller', 'success');
          this.inscripcion.alumno_id = 0;
          this.cargarDatos();
        },
        error: (err) => {
          this.mostrarToast(err?.error?.message || 'No se pudo inscribir al alumno en este taller.', 'danger');
        },
      });
  }

  async confirmarBajaAlumno(taller: Taller, alumno: Alumno): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Baja del taller',
      message: `¿Dar de baja a ${alumno.nombre} del taller "${taller.nombre}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Dar de baja',
          role: 'destructive',
          handler: () => {
            this.api.bajaAlumno(taller.id, alumno.id).subscribe({
              next: (res) => {
                this.mostrarToast(res.message || 'Alumno dado de baja', 'success');
                this.cargarDatos();
              },
              error: (err) => {
                this.mostrarToast(err?.error?.message || 'No se pudo procesar la baja.', 'danger');
              },
            });
          },
        },
      ],
    });
    await alert.present();
  }

  async confirmarEliminarTaller(taller: Taller): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar taller',
      message: `¿Eliminar el taller "${taller.nombre}"? Se quitarán también sus inscripciones.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.api.eliminarTaller(taller.id).subscribe({
              next: (res) => {
                if (this.editandoTallerId() === taller.id) {
                  this.cancelarEdicionTaller();
                }
                this.mostrarToast(res.message || 'Taller eliminado', 'success');
                this.cargarDatos();
              },
              error: (err) => {
                this.mostrarToast(err?.error?.message || 'No se pudo eliminar el taller.', 'danger');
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
