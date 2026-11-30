import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly storageKey = 'tecno-daniel-dark-mode';
  isDarkMode = localStorage.getItem(this.storageKey) === 'true';

  toggle(): boolean {
    this.isDarkMode = !this.isDarkMode;
    localStorage.setItem(this.storageKey, String(this.isDarkMode));
    return this.isDarkMode;
  }
}
