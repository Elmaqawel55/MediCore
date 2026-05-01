import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NavbarComponent } from '../../../shared/components/navbar.component';
import { AuthService } from '../../../core/services/auth.service';
import { PatientService, Patient } from '../../../core/services/patient.service';
import { AppointmentService, Appointment } from '../../../core/services/appointment.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NavbarComponent],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
})
export class ProfileComponent implements OnInit {
  form: FormGroup;
  patient: Patient | null = null;
  appointments: Appointment[] = [];
  editMode = false;
  saving = false;
  loading = true;
  successMsg = '';
  activeTab: 'profile' | 'history' = 'profile';

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private patientService: PatientService,
    private appointmentService: AppointmentService
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      dob: ['', Validators.required],
      gender: ['', Validators.required],
      address: ['', Validators.required],
      bloodGroup: ['', Validators.required],
    });
  }

  ngOnInit() {
    const user = this.auth.getCurrentUser();
    if (!user) return;
    this.patientService.getPatientByUserId(user.id!).subscribe({
      next: (patients) => {
        this.loading = false;
        if (patients.length > 0) {
          this.patient = patients[0];
          this.form.patchValue(this.patient);
          this.appointmentService
            .getAppointmentsByPatient(this.patient.id!)
            .subscribe((a) => (this.appointments = a));
        }
      },
      error: () => (this.loading = false),
    });
  }

  startEdit() { this.editMode = true; }
  cancelEdit() { this.editMode = false; if (this.patient) this.form.patchValue(this.patient); }

  save() {
    if (this.form.invalid || !this.patient) return;
    this.saving = true;
    this.patientService.updatePatient(this.patient.id!, this.form.value).subscribe({
      next: (p) => {
        this.patient = p;
        this.saving = false;
        this.editMode = false;
        this.successMsg = 'Profile updated successfully!';
        setTimeout(() => (this.successMsg = ''), 3000);
      },
      error: () => (this.saving = false),
    });
  }

  getStatusClass(status: string) {
    const map: Record<string, string> = { pending: 'badge-pending', confirmed: 'badge-confirmed', cancelled: 'badge-cancelled', completed: 'badge-completed' };
    return map[status] ?? '';
  }
}
