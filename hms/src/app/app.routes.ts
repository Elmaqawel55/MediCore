import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/doctors', pathMatch: 'full' },

  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then(m => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register.component').then(m => m.RegisterComponent),
  },

  // Doctors (public)
  {
    path: 'doctors',
    loadComponent: () =>
      import('./features/doctors/doctor-list/doctor-list.component').then(m => m.DoctorListComponent),
  },
  {
    path: 'doctors/:id',
    loadComponent: () =>
      import('./features/doctors/doctor-detail/doctor-detail.component').then(m => m.DoctorDetailComponent),
  },

  // Patient routes
  {
    path: 'patient/profile',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['patient'] },
    loadComponent: () =>
      import('./features/patients/profile/profile.component').then(m => m.ProfileComponent),
  },
  {
    path: 'appointments/book',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['patient'] },
    loadComponent: () =>
      import('./features/appointments/booking/booking.component').then(m => m.BookingComponent),
  },
  {
    path: 'appointments',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/appointments/list/list.component').then(m => m.AppointmentListComponent),
  },
  {
    path: 'patient/prescriptions',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['patient'] },
    loadComponent: () =>
      import('./features/prescriptions/patient/patient.component').then(m => m.PatientPrescriptionsComponent),
  },

  // Doctor routes
  {
    path: 'doctor/prescriptions',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['doctor'] },
    loadComponent: () =>
      import('./features/prescriptions/doctor/doctor.component').then(m => m.DoctorPrescriptionsComponent),
  },

  // Admin routes
  {
    path: 'admin/dashboard',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['admin'] },
    loadComponent: () =>
      import('./features/admin/dashboard/dashboard.component').then(m => m.AdminDashboardComponent),
  },
  {
    path: 'admin/doctors',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['admin'] },
    loadComponent: () =>
      import('./features/admin/doctors/doctors.component').then(m => m.AdminDoctorsComponent),
  },
  {
    path: 'admin/patients',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['admin'] },
    loadComponent: () =>
      import('./features/admin/patients/patients.component').then(m => m.AdminPatientsComponent),
  },
  {
    path: 'admin/appointments',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['admin'] },
    loadComponent: () =>
      import('./features/admin/appointments/appointments.component').then(m => m.AdminAppointmentsComponent),
  },

  { path: '**', redirectTo: '/login' },
];
