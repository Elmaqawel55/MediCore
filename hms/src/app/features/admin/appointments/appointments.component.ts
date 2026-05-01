import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from '../../../shared/components/navbar.component';
import { AppointmentService, Appointment } from '../../../core/services/appointment.service';

@Component({
  selector: 'app-admin-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './appointments.component.html',
  styleUrls: ['./appointments.component.css'],
})
export class AdminAppointmentsComponent implements OnInit {
  appointments: Appointment[] = [];
  loading = true;
  filterStatus = 'all';
  search = '';

  constructor(private appointmentService: AppointmentService) {}

  ngOnInit() {
    this.appointmentService.getAppointments().subscribe({
      next: (a) => { this.appointments = [...a].reverse(); this.loading = false; },
      error: () => (this.loading = false),
    });
  }

  get filtered(): Appointment[] {
    return this.appointments.filter(a => {
      const matchStatus = this.filterStatus === 'all' || a.status === this.filterStatus;
      const q = this.search.toLowerCase();
      const matchSearch = !this.search || (a.patientName ?? '').toLowerCase().includes(q) || (a.doctorName ?? '').toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }

  updateStatus(id: number, status: string) {
    this.appointmentService.updateAppointment(id, { status: status as any }).subscribe(() => {
      const apt = this.appointments.find(a => a.id === id);
      if (apt) apt.status = status as any;
    });
  }

  delete(id: number) {
    if (!confirm('Delete this appointment?')) return;
    this.appointmentService.deleteAppointment(id).subscribe(() => {
      this.appointments = this.appointments.filter(a => a.id !== id);
    });
  }

  countByStatus(status: string): number {
    return status === 'all' ? this.appointments.length : this.appointments.filter(a => a.status === status).length;
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = { pending: 'badge-pending', confirmed: 'badge-confirmed', cancelled: 'badge-cancelled', completed: 'badge-completed' };
    return map[status] ?? '';
  }
}
