import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonTitle,
  IonToolbar, IonSegmentButton, IonSegment, IonCardHeader } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  megaphoneOutline,
  peopleOutline,
  ribbonOutline,
  schoolOutline,
} from 'ionicons/icons';
import { AuthService } from '../core/auth/auth.service';
import { OPCIONES_MENU } from '../shared/menu';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [IonCardHeader, IonSegment, IonSegmentButton,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonTitle,
    IonButton,
    IonContent,
    IonList,
    IonItem,
    IonIcon,
    IonLabel,
    IonCard,
    IonCardContent,
  ],
})
export class HomePage {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  // Tomamos únicamente las 4 secciones principales (excluyendo '/home')
  readonly secciones = OPCIONES_MENU.filter((o) => o.url !== '/home');

  constructor() {
    addIcons({
      schoolOutline,
      ribbonOutline,
      megaphoneOutline,
      peopleOutline,
    });
  }

  cerrarSesion(): void {
    this.auth.logout();
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
