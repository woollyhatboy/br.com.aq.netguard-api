import { Injectable, computed, signal } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { User, UserRole } from '../models';
import { MOCK_USERS } from '../../mock/mock-data';

const STORAGE_KEY = 'netguard.user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly currentUser = signal<User | null>(this.restore());
  readonly isAuthenticated = computed(() => this.currentUser() !== null);
  readonly role = computed<UserRole | null>(() => this.currentUser()?.role ?? null);

  login(email: string, _password: string): Observable<User> {
    const user = MOCK_USERS.find(u => u.email.toLowerCase() === email.toLowerCase()) ?? MOCK_USERS[0];
    return of(user).pipe(delay(500));
  }

  setUser(user: User): void {
    this.currentUser.set(user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  }

  switchRole(role: UserRole): void {
    const user = this.currentUser();
    if (!user) return;
    this.setUser({ ...user, role });
  }

  logout(): void {
    this.currentUser.set(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  private restore(): User | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) as User : null;
    } catch { return null; }
  }
}
