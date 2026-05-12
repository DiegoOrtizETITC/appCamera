import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';

import {
  CapacitorSQLite,
  SQLiteConnection,
  SQLiteDBConnection
} from '@capacitor-community/sqlite';

@Injectable({
  providedIn: 'root'
})
export class PhotoDbService {

  private sqlite: SQLiteConnection = new SQLiteConnection(CapacitorSQLite);

  private db!: SQLiteDBConnection;

  private isWeb = Capacitor.getPlatform() === 'web';

  async init() {

    // WEB -> usar localStorage
    if(this.isWeb) {
      console.log('Modo WEB usando localStorage');
      return;
    }

    // MOBILE -> SQLite
    this.db = await this.sqlite.createConnection(
      'photos_db',
      false,
      'no-encryption',
      1,
      false
    );

    await this.db.open();

    await this.db.execute(`
      CREATE TABLE IF NOT EXISTS photos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        image TEXT NOT NULL,
        date TEXT NOT NULL,
        caption TEXT NOT NULL
      );
    `);

    console.log('SQLite inicializado');
  }

  async savePhoto(photo: any) {

    // WEB
    if(this.isWeb) {

      const photos = JSON.parse(
        localStorage.getItem('photos') || '[]'
      );

      photos.unshift(photo);

      localStorage.setItem(
        'photos',
        JSON.stringify(photos)
      );

      return;
    }

    // MOBILE SQLite
    const query = `
      INSERT INTO photos (image, date, caption)
      VALUES (?, ?, ?);
    `;

    await this.db.run(query, [
      photo.image,
      photo.date,
      photo.caption
    ]);
  }

  async getPhotos() {

    if(this.isWeb) {

      return JSON.parse(
        localStorage.getItem('photos') || '[]'
      );
    }

    const result = await this.db.query(`
      SELECT * FROM photos
      ORDER BY id DESC;
    `);

    return result.values || [];
  }

  async deletePhoto(id: number) {

    if(this.isWeb) {

      const photos = JSON.parse(
        localStorage.getItem('photos') || '[]'
      );

      const updatedPhotos = photos.filter(
        (photo: any) => photo.id !== id
      );

      localStorage.setItem(
        'photos',
        JSON.stringify(updatedPhotos)
      );

      return;
    }
  }
async toggleFavorite(id: number) {

  // WEB
  if(this.isWeb) {

    const photos = JSON.parse(
      localStorage.getItem('photos') || '[]'
    );

    const updatedPhotos = photos.map((photo: any) => {

      if(photo.id === id) {
        photo.favorite = !photo.favorite;
      }

      return photo;
    });

    localStorage.setItem(
      'photos',
      JSON.stringify(updatedPhotos)
    );

    return;
  }
}

async updateCaption(id: number, newCaption: string) {

  // WEB
  if(this.isWeb) {

    const photos = JSON.parse(
      localStorage.getItem('photos') || '[]'
    );

    const updatedPhotos = photos.map((photo: any) => {

      if(photo.id === id) {
        photo.caption = newCaption;
      }

      return photo;
    });

    localStorage.setItem(
      'photos',
      JSON.stringify(updatedPhotos)
    );

    return;
  }
}
}