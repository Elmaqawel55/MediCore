import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { NavbarComponent } from '../../../shared/components/navbar.component';
import { AuthService } from '../../../core/services/auth.service';
import { PatientService } from '../../../core/services/patient.service';
import { PrescriptionService, Prescription } from '../../../core/services/prescription.service';

@Component({
  selector: 'app-doctor-prescriptions',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NavbarComponent],
  templateUrl: './doctor.component.html',
  styleUrls: ['./doctor.component.css'],
})
export class DoctorPrescriptionsComponent implements OnInit {
  prescriptions: Prescription[] = [];
  patients: any[] = [];
  form: FormGroup;
  showForm = false;
  loading = false;
  listLoading = true;
  success = '';
  error = '';
  doctorId!: number;
  doctorName = '';
  expandedId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private patientService: PatientService,
    private prescriptionService: PrescriptionService
  ) {
    this.form = this.fb.group({
      patientId: ['', Validators.required],
      patientName: [''],
      diagnosis: ['', Validators.required],
      instructions: [''],
      medications: this.fb.array([this.newMed()]),
    });
  }

  ngOnInit() {
    const user = this.auth.getCurrentUser();
    this.doctorId = user?.doctorId ?? 1;
    this.doctorName = user?.name ?? '';

    this.prescriptionService.getPrescriptionsByDoctor(this.doctorId).subscribe((p) => {
      this.prescriptions = p.reverse();
      this.listLoading = false;
    });
    this.patientService.getPatients().subscribe((p) => (this.patients = p));
  }

  get meds(): FormArray { return this.form.get('medications') as FormArray; }
  newMed(): FormGroup { return this.fb.group({ name: ['', Validators.required], dosage: [''], frequency: [''], duration: [''] }); }
  addMed() { this.meds.push(this.newMed()); }
  removeMed(i: number) { if (this.meds.length > 1) this.meds.removeAt(i); }

  onPatientChange() {
    const p = this.patients.find((p) => p.id == this.form.value.patientId);
    this.form.patchValue({ patientName: p?.name ?? '' });
  }

  openForm() { this.showForm = true; this.success = ''; this.error = ''; }
  closeForm() { this.showForm = false; this.form.reset(); this.meds.clear(); this.meds.push(this.newMed()); }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.prescriptionService.addPrescription({
      ...this.form.value,
      doctorId: this.doctorId,
      doctorName: this.doctorName,
      date: new Date().toISOString().split('T')[0],
    }).subscribe({
      next: (p) => {
        this.prescriptions.unshift(p);
        this.loading = false;
        this.closeForm();
        this.success = 'Prescription added successfully!';
        setTimeout(() => (this.success = ''), 3000);
      },
      error: () => { this.loading = false; this.error = 'Failed to save prescription.'; },
    });
  }

  toggleExpand(id: number) { this.expandedId = this.expandedId === id ? null : id; }

  deletePrescription(id: number) {
    if (!confirm('Delete this prescription?')) return;
    this.prescriptionService.deletePrescription(id).subscribe(() => {
      this.prescriptions = this.prescriptions.filter(p => p.id !== id);
    });
  }
}
