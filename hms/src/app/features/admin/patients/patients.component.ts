import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NavbarComponent } from '../../../shared/components/navbar.component';
import { PatientService, Patient } from '../../../core/services/patient.service';

@Component({
  selector: 'app-admin-patients',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NavbarComponent],
  templateUrl: './patients.component.html',
  styleUrls: ['./patients.component.css'],
})
export class AdminPatientsComponent implements OnInit {
  patients: Patient[] = [];
  form: FormGroup;
  editingId: number | null = null;
  showForm = false;
  loading = true;
  saving = false;
  search = '';

  constructor(private fb: FormBuilder, private patientService: PatientService) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      dob: ['', Validators.required],
      gender: ['male', Validators.required],
      address: ['', Validators.required],
      bloodGroup: ['O+', Validators.required],
    });
  }

  ngOnInit() {
    this.patientService.getPatients().subscribe({
      next: (p) => { this.patients = p; this.loading = false; },
      error: () => (this.loading = false),
    });
  }

  get filtered(): Patient[] {
    if (!this.search.trim()) return this.patients;
    const q = this.search.toLowerCase();
    return this.patients.filter(p => p.name.toLowerCase().includes(q) || p.email.toLowerCase().includes(q));
  }

  openAdd() { this.editingId = null; this.form.reset({ gender: 'male', bloodGroup: 'O+' }); this.showForm = true; }
  openEdit(p: Patient) { this.editingId = p.id!; this.form.patchValue(p); this.showForm = true; }
  closeForm() { this.showForm = false; this.editingId = null; }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    if (this.editingId) {
      this.patientService.updatePatient(this.editingId, this.form.value).subscribe({
        next: (updated) => {
          const idx = this.patients.findIndex(p => p.id === this.editingId);
          if (idx > -1) this.patients[idx] = updated;
          this.saving = false; this.closeForm();
        },
        error: () => (this.saving = false),
      });
    } else {
      this.patientService.addPatient(this.form.value).subscribe({
        next: (p) => { this.patients.push(p); this.saving = false; this.closeForm(); },
        error: () => (this.saving = false),
      });
    }
  }

  delete(id: number) {
    if (!confirm('Delete this patient? This cannot be undone.')) return;
    this.patientService.deletePatient(id).subscribe(() => {
      this.patients = this.patients.filter(p => p.id !== id);
    });
  }
}
