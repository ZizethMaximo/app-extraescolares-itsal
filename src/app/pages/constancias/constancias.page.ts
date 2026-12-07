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
  IonList,
  IonMenuButton,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { createOutline, ribbonOutline, trashOutline } from 'ionicons/icons';

import { ExtraescolaresService } from '../../core/api/extraescolares.service';
import { Alumno, ConstanciaCredito } from '../../core/models/extraescolares.models';

@Component({
  selector: 'app-constancias',
  templateUrl: './constancias.page.html',
  styleUrls: ['./constancias.page.scss'],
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
  ],
})
export class ConstanciasPage implements OnInit {
  private readonly api = inject(ExtraescolaresService);
  private readonly toastCtrl = inject(ToastController);
  private readonly alertCtrl = inject(AlertController);

  readonly constancias = signal<ConstanciaCredito[]>([]);
  readonly alumnos = signal<Alumno[]>([]);
  readonly editandoConstanciaId = signal<number | null>(null);

  nuevaConstancia = {
    folio: '',
    fecha_emision: this.obtenerFechaHoy(),
    desempeno: 'Excelente' as 'Excelente' | 'Notable' | 'Bueno' | 'Suficiente',
    alumno_id: 0,
  };

  constructor() {
    addIcons({ createOutline, ribbonOutline, trashOutline });
  }

  ngOnInit(): void {
    this.cargarDatos();
  }

  ionViewWillEnter(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.api.getConstancias().subscribe((res) => this.constancias.set(res.data));
    this.api.getAlumnos().subscribe((res) => this.alumnos.set(res.data));
  }

  editarConstancia(constancia: ConstanciaCredito): void {
    this.editandoConstanciaId.set(constancia.id);
    this.nuevaConstancia = {
      folio: constancia.folio,
      fecha_emision: constancia.fecha_emision,
      desempeno: (constancia.desempeno as 'Excelente' | 'Notable' | 'Bueno' | 'Suficiente') || 'Excelente',
      alumno_id: Number(constancia.alumno_id || constancia.alumno?.id || 0),
    };
  }

  cancelarEdicionConstancia(): void {
    this.editandoConstanciaId.set(null);
    this.nuevaConstancia = {
      folio: '',
      fecha_emision: this.obtenerFechaHoy(),
      desempeno: 'Excelente',
      alumno_id: 0,
    };
  }

  guardarConstancia(): void {
    if (!this.nuevaConstancia.folio.trim() || !this.nuevaConstancia.alumno_id) {
      this.mostrarToast('Escribe el folio oficial y selecciona un alumno.', 'danger');
      return;
    }

    const folioFormateado = this.nuevaConstancia.folio.trim().toUpperCase();
    const idEditando = this.editandoConstanciaId();

    const peticion$ = idEditando
      ? this.api.actualizarConstancia(idEditando, {
          folio: folioFormateado,
          fecha_emision: this.nuevaConstancia.fecha_emision,
          desempeno: this.nuevaConstancia.desempeno,
        })
      : this.api.emitirConstancia({
          ...this.nuevaConstancia,
          folio: folioFormateado,
        });

    peticion$.subscribe({
      next: (res) => {
        this.mostrarToast(
          res.message || (idEditando ? 'Constancia actualizada correctamente' : 'Constancia emitida correctamente'),
          'success'
        );
        this.cancelarEdicionConstancia();
        this.cargarDatos();
      },
      error: (err) => {
        const errores = err?.error?.errors;
        const detalle = errores?.alumno_id?.[0] || errores?.folio?.[0] || err?.error?.message;
        this.mostrarToast(detalle || 'No se pudo guardar la constancia.', 'danger');
      },
    });
  }

  async confirmarEliminarConstancia(constancia: ConstanciaCredito): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Revocar constancia',
      message: `¿Eliminar la constancia ${constancia.folio} de ${constancia.alumno?.nombre}? El alumno volverá a estado pendiente.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.api.eliminarConstancia(constancia.id).subscribe({
              next: (res) => {
                if (this.editandoConstanciaId() === constancia.id) {
                  this.cancelarEdicionConstancia();
                }
                this.mostrarToast(res.message || 'Constancia eliminada', 'success');
                this.cargarDatos();
              },
              error: (err) => {
                this.mostrarToast(err?.error?.message || 'No se pudo eliminar la constancia.', 'danger');
              },
            });
          },
        },
      ],
    });
    await alert.present();
  }

  private obtenerFechaHoy(): string {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  }

  private async mostrarToast(message: string, color: 'success' | 'danger'): Promise<void> {
    const toast = await this.toastCtrl.create({
      message,
      color,
      duration: 3500,
      position: 'bottom',
    });
    await toast.present();
  }
}
