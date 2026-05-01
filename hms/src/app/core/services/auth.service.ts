import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface User {
  id?: number;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'doctor' | 'patient';
  doctorId?: number;
  patientId?: number;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private baseUrl = 'http://localhost:3000';

  constructor(private http: HttpClient, private router: Router) {}

  register(user: User): Observable<User> {
    return this.http.post<User>(`${this.baseUrl}/users`, user);
  }

  login(email: string, password: string): Observable<User> {
    return this.http
      .get<User[]>(`${this.baseUrl}/users?email=${email}&password=${password}`)
      .pipe(
        map((users) => {
          if (!users || users.length === 0) {
            throw new Error('Invalid credentials');
          }
          const user = users[0];
          localStorage.setItem('currentUser', JSON.stringify(user));
          return user;
        }),
        catchError((err) => throwError(() => err))
      );
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    this.router.navigate(['/login']);
  }

  getCurrentUser(): User | null {
    const data = localStorage.getItem('currentUser');
    return data ? JSON.parse(data) : null;
  }

  isLoggedIn(): boolean {
    return !!this.getCurrentUser();
  }

  getRole(): string | null {
    return this.getCurrentUser()?.role ?? null;
  }

  redirectByRole(role: string): void {
    const routes: Record<string, string> = {
      admin: '/admin/dashboard',
      doctor: '/doctor/prescriptions',
      patient: '/patient/profile',
    };
    this.router.navigate([routes[role] ?? '/login']);
  }
}
