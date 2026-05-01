import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NavbarComponent } from '../../../shared/components/navbar.component';
import { AuthService } from '../../../core/services/auth.service';
import { AppointmentService, Appointment } from '../../../core/services/appointment.service';
import { PatientService } from '../../../core/services/patient.service';

@Component({
  selector: 'app-appointment-list',
  standalone: true,
  imports: [CommonModule, RouterLink, NavbarComponent],
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.css'],
})
export class AppointmentListComponent implements OnInit {
  appointments: Appointment[] = [];
  filtered: Appointment[] = [];
  loading = true;
  filterStatus = 'all';
  role = '';

  constructor(
    private auth: AuthService,
    private appointmentService: AppointmentService,
    private patientService: PatientService
  ) {}

  ngOnInit() {
    const user = this.auth.getCurrentUser();
    this.role = user?.role ?? '';

    if (this.role === 'patient') {
      this.patientService.getPatientByUserId(user!.id!).subscribe((patients) => {
        if (patients[0]) {
          this.appointmentService
            .getAppointmentsByPatient(patients[0].id!)
            .subscribe((a) => { this.appointments = a; this.applyFilter(); this.loading = false; });
        } else { this.loading = false; }
      });
    } else if (this.role === 'doctor') {
      const doctorId = user?.doctorId ?? 1;
      this.appointmentService.getAppointmentsByDoctor(doctorId).subscribe((a) => {
        this.appointments = a; this.applyFilter(); this.loading = false;
      });
    } else {
      this.appointmentService.getAppointments().subscribe((a) => {
        this.appointments = a; this.applyFilter(); this.loading = false;
      });
    }
  }

  applyFilter() {
    this.filtered = this.filterStatus === 'all'
      ? [...this.appointments]
      : this.appointments.filter(a => a.status === this.filterStatus);
  }

  setFilter(status: string) { this.filterStatus = status; this.applyFilter(); }

  updateStatus(id: number, status: string) {
    this.appointmentService.updateAppointment(id, { status: status as any }).subscribe(() => {
      const apt = this.appointments.find(a => a.id === id);
      if (apt) { apt.status = status as any; this.applyFilter(); }
    });
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = { pending: 'badge-pending', confirmed: 'badge-confirmed', cancelled: 'badge-cancelled', completed: 'badge-completed' };
    return map[status] ?? '';
  }

  countByStatus(status: string) {
    return status === 'all' ? this.appointments.length : this.appointments.filter(a => a.status === status).length;
  }
}
