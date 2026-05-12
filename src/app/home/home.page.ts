import { Component, OnInit } from '@angular/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { AlertController } from '@ionic/angular';

import { PhotoDbService } from '../services/photo-db.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {

  photos: any[] = [];

  constructor(
    private alertController: AlertController,
    private photoDb: PhotoDbService
  ) {}

  async ngOnInit() {

    await this.photoDb.init();

    await this.loadPhotos();
  }

  async takePicture() {

    try {

      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
      });

      const description = await this.askDescription();

      const newPhoto = {
        id: Date.now(),
        image: image.dataUrl || '',
        date: new Date().toLocaleDateString(),
        caption: description,
        favorite: false
      };

      await this.photoDb.savePhoto(newPhoto);

      await this.loadPhotos();

    } catch(error) {

      console.error(error);
    }
  }

async loadPhotos() {

  this.photos = await this.photoDb.getPhotos();

  console.log('Photos array:', this.photos);
}

  async askDescription(): Promise<string> {

    return new Promise(async (resolve) => {

      const alert = await this.alertController.create({
        header: 'Descripción',
        inputs: [
          {
            name: 'caption',
            type: 'text',
            placeholder: 'Escribe una descripción'
          }
        ],
        buttons: [
          {
            text: 'Cancelar',
            role: 'cancel',
            handler: () => resolve('Sin descripción')
          },
          {
            text: 'Guardar',
            handler: (data) => resolve(data.caption)
          }
        ]
      });

      await alert.present();

    });
  }

  async deletePhoto(id: number) {

  await this.photoDb.deletePhoto(id);

  await this.loadPhotos();
}

async toggleFavorite(id: number) {

  await this.photoDb.toggleFavorite(id);

  await this.loadPhotos();
}

async editCaption(photo: any) {

  const alert = await this.alertController.create({
    header: 'Editar descripción',
    inputs: [
      {
        name: 'caption',
        type: 'text',
        value: photo.caption
      }
    ],
    buttons: [
      {
        text: 'Cancelar',
        role: 'cancel'
      },
      {
        text: 'Guardar',
        handler: async (data) => {

          await this.photoDb.updateCaption(
            photo.id,
            data.caption
          );

          await this.loadPhotos();
        }
      }
    ]
  });

  await alert.present();
}

async confirmDelete(photoId: number) {

  const alert = await this.alertController.create({

    header: 'Eliminar foto',

    message: '¿Deseas eliminar esta foto?',

    buttons: [

      {
        text: 'Cancelar',
        role: 'cancel'
      },

      {
        text: 'Eliminar',
        role: 'destructive',

        handler: async () => {

          await this.photoDb.deletePhoto(photoId);

          await this.loadPhotos();
        }
      }
    ]
  });

  await alert.present();
}
}