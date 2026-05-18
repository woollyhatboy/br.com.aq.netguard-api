import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LayoutService {
  readonly mobileNavOpen = signal(false);

  open(): void { this.mobileNavOpen.set(true); }
  close(): void { this.mobileNavOpen.set(false); }
  toggle(): void { this.mobileNavOpen.update(v => !v); }
}
