import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from '../../../shared/components/navbar.component';
import { AuthService } from '../../../core/services/auth.service';
import { PatientService } from '../../../core/services/patient.service';
import { PrescriptionService, Prescription } from '../../../core/services/prescription.service';

@Component({
  selector: 'app-patient-prescriptions',
  standalone: true,
  imports: [CommonModule, NavbarComponent],
  templateUrl: './patient.component.html',
  styleUrls: ['./patient.component.css'],
})
export class PatientPrescriptionsComponent implements OnInit {
  prescriptions: Prescription[] = [];
  loading = true;
  expandedId: number | null = null;

  constructor(
    private auth: AuthService,
    private patientService: PatientService,
    private prescriptionService: PrescriptionService
  ) {}

  ngOnInit() {
    const user = this.auth.getCurrentUser();
    if (!user) return;
    this.patientService.getPatientByUserId(user.id!).subscribe({
      next: (patients) => {
        if (patients.length > 0) {
          this.prescriptionService
            .getPrescriptionsByPatient(patients[0].id!)
            .subscribe((p) => {
              this.prescriptions = [...p].reverse();
              this.loading = false;
            });
        } else {
          this.loading = false;
        }
      },
      error: () => (this.loading = false),
    });
  }

  toggle(id: number) {
    this.expandedId = this.expandedId === id ? null : id;
  }
}
