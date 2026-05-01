import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { NavbarComponent } from '../../../shared/components/navbar.component';
import { DoctorService } from '../../../core/services/doctor.service';
import { PatientService } from '../../../core/services/patient.service';
import { AppointmentService, Appointment } from '../../../core/services/appointment.service';
import { PrescriptionService } from '../../../core/services/prescription.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, NavbarComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class AdminDashboardComponent implements OnInit {
  stats = { doctors: 0, patients: 0, appointments: 0, prescriptions: 0, pending: 0, confirmed: 0, cancelled: 0, completed: 0 };
  recentAppointments: Appointment[] = [];
  loading = true;

  constructor(
    private doctorService: DoctorService,
    private patientService: PatientService,
    private appointmentService: AppointmentService,
    private prescriptionService: PrescriptionService
  ) {}

  ngOnInit() {
    forkJoin({
      doctors: this.doctorService.getDoctors(),
      patients: this.patientService.getPatients(),
      appointments: this.appointmentService.getAppointments(),
      prescriptions: this.prescriptionService.getPrescriptions(),
    }).subscribe({
      next: ({ doctors, patients, appointments, prescriptions }) => {
        this.stats.doctors = doctors.length;
        this.stats.patients = patients.length;
        this.stats.appointments = appointments.length;
        this.stats.prescriptions = prescriptions.length;
        this.stats.pending = appointments.filter(a => a.status === 'pending').length;
        this.stats.confirmed = appointments.filter(a => a.status === 'confirmed').length;
        this.stats.cancelled = appointments.filter(a => a.status === 'cancelled').length;
        this.stats.completed = appointments.filter(a => a.status === 'completed').length;
        this.recentAppointments = [...appointments].reverse().slice(0, 8);
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = { pending: 'badge-pending', confirmed: 'badge-confirmed', cancelled: 'badge-cancelled', completed: 'badge-completed' };
    return map[status] ?? '';
  }
}
