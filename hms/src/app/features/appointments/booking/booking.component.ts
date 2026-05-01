import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NavbarComponent } from '../../../shared/components/navbar.component';
import { DoctorService, Doctor } from '../../../core/services/doctor.service';
import { AuthService } from '../../../core/services/auth.service';
import { PatientService } from '../../../core/services/patient.service';
import { AppointmentService } from '../../../core/services/appointment.service';

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule,NavbarComponent],
  templateUrl: './booking.component.html',
  styleUrls: ['./booking.component.css'],
})
export class BookingComponent implements OnInit {
  form: FormGroup;
  doctors: Doctor[] = [];
  loading = false;
  success = '';
  error = '';
  minDate = new Date().toISOString().split('T')[0];
  timeSlots = ['08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30','13:00','13:30','14:00','14:30','15:00','15:30','16:00','16:30'];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private doctorService: DoctorService,
    private auth: AuthService,
    private patientService: PatientService,
    private appointmentService: AppointmentService
  ) {
    const nav = this.router.getCurrentNavigation();
    const preselected = nav?.extras?.state?.['doctorId'] ?? '';
    this.form = this.fb.group({
      doctorId: [preselected, Validators.required],
      date: ['', Validators.required],
      time: ['', Validators.required],
      reason: ['', [Validators.required, Validators.minLength(10)]],
    });
  }

  ngOnInit() {
    this.doctorService.getDoctors().subscribe((d) => (this.doctors = d));
  }

  get selectedDoctor(): Doctor | undefined {
    return this.doctors.find(d => d.id == this.form.value.doctorId);
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.error = '';
    const user = this.auth.getCurrentUser();

    this.patientService.getPatientByUserId(user!.id!).subscribe({
      next: (patients) => {
        if (!patients.length) {
          this.error = 'Patient profile not found. Please contact admin.';
          this.loading = false;
          return;
        }
        const patient = patients[0];
        const doctor = this.selectedDoctor;
        this.appointmentService.bookAppointment({
          ...this.form.value,
          patientId: patient.id,
          patientName: patient.name,
          doctorName: doctor?.name ?? '',
          status: 'pending',
        }).subscribe({
          next: () => {
            this.loading = false;
            this.success = 'Appointment booked successfully! Redirecting...';
            setTimeout(() => this.router.navigate(['/appointments']), 2000);
          },
          error: () => { this.loading = false; this.error = 'Failed to book. Please try again.'; },
        });
      },
      error: () => { this.loading = false; this.error = 'Could not retrieve patient profile.'; },
    });
  }
}
