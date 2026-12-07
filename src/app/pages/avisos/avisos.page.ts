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
  IonTextarea,
  IonTitle,
  IonToggle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { createOutline, megaphoneOutline, trashOutline } from 'ionicons/icons';

import { ExtraescolaresService } from '../../core/api/extraescolares.service';
import { Aviso } from '../../core/models/extraescolares.models';

@Component({
  selector: 'app-avisos',
  templateUrl: './avisos.page.html',
  styleUrls: ['./avisos.page.scss'],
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
    IonTextarea,
    IonToggle,
    IonButton,
    IonIcon,
    IonList,
    IonBadge,
  ],
})
export class AvisosPage implements OnInit {
  private readonly api = inject(ExtraescolaresService);
  private readonly toastCtrl = inject(ToastController);
  private readonly alertCtrl = inject(AlertController);

  readonly avisos = signal<Aviso[]>([]);
  readonly editandoAvisoId = signal<number | null>(null);

  nuevoAviso = {
    titulo: '',
    mensaje: '',
    importante: false,
  };

  constructor() {
    addIcons({ createOutline, megaphoneOutline, trashOutline });
  }

  ngOnInit(): void {
    this.cargarAvisos();
  }

  ionViewWillEnter(): void {
    this.cargarAvisos();
  }

  cargarAvisos(): void {
    this.api.getAvisos().subscribe((res) => this.avisos.set(res.data));
  }

  editarAviso(aviso: Aviso): void {
    this.editandoAvisoId.set(aviso.id);
    this.nuevoAviso = {
      titulo: aviso.titulo,
      mensaje: aviso.mensaje,
      importante: Boolean(aviso.importante),
    };
  }

  cancelarEdicionAviso(): void {
    this.editandoAvisoId.set(null);
    this.nuevoAviso = {
      titulo: '',
      mensaje: '',
      importante: false,
    };
  }

  publicarAviso(): void {
    if (!this.nuevoAviso.titulo.trim() || !this.nuevoAviso.mensaje.trim()) {
      this.mostrarToast('Escribe el título y el mensaje del aviso.', 'danger');
      return;
    }

    const idEditando = this.editandoAvisoId();
    const peticion$ = idEditando
      ? this.api.actualizarAviso(idEditando, this.nuevoAviso)
      : this.api.crearAviso(this.nuevoAviso);

    peticion$.subscribe({
      next: (res) => {
        this.mostrarToast(
          res.message || (idEditando ? 'Aviso actualizado correctamente' : 'Aviso publicado correctamente'),
          'success'
        );
        this.cancelarEdicionAviso();
        this.cargarAvisos();
      },
      error: (err) => {
        this.mostrarToast(err?.error?.message || 'Error al guardar el aviso.', 'danger');
      },
    });
  }

  async confirmarEliminarAviso(aviso: Aviso): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar aviso',
      message: `¿Seguro que deseas eliminar el comunicado "${aviso.titulo}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.api.eliminarAviso(aviso.id).subscribe({
              next: (res) => {
                if (this.editandoAvisoId() === aviso.id) {
                  this.cancelarEdicionAviso();
                }
                this.mostrarToast(res.message || 'Aviso eliminado', 'success');
                this.cargarAvisos();
              },
              error: (err) => {
                this.mostrarToast(err?.error?.message || 'No se pudo eliminar el aviso.', 'danger');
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
