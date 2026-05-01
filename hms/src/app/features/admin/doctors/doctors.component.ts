import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NavbarComponent } from '../../../shared/components/navbar.component';
import { DoctorService, Doctor } from '../../../core/services/doctor.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-doctors',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NavbarComponent,FormsModule],
  templateUrl: './doctors.component.html',
  styleUrls: ['./doctors.component.css'],
})
export class AdminDoctorsComponent implements OnInit {
  doctors: Doctor[] = [];
  form: FormGroup;
  editingId: number | null = null;
  showForm = false;
  loading = true;
  saving = false;
  search = '';

  constructor(private fb: FormBuilder, private doctorService: DoctorService) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      specialty: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      experience: [0, [Validators.required, Validators.min(0)]],
      available: [true],
      bio: [''],
    });
  }

  ngOnInit() {
    this.doctorService.getDoctors().subscribe({
      next: (d) => { this.doctors = d; this.loading = false; },
      error: () => (this.loading = false),
    });
  }

  get filtered(): Doctor[] {
    if (!this.search.trim()) return this.doctors;
    const q = this.search.toLowerCase();
    return this.doctors.filter(d => d.name.toLowerCase().includes(q) || d.specialty.toLowerCase().includes(q));
  }

  openAdd() { this.editingId = null; this.form.reset({ available: true, experience: 0 }); this.showForm = true; }

  openEdit(d: Doctor) { this.editingId = d.id!; this.form.patchValue(d); this.showForm = true; }

  closeForm() { this.showForm = false; this.editingId = null; }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    if (this.editingId) {
      this.doctorService.updateDoctor(this.editingId, this.form.value).subscribe({
        next: (updated) => {
          const idx = this.doctors.findIndex(d => d.id === this.editingId);
          if (idx > -1) this.doctors[idx] = updated;
          this.saving = false; this.closeForm();
        },
        error: () => (this.saving = false),
      });
    } else {
      this.doctorService.addDoctor(this.form.value).subscribe({
        next: (d) => { this.doctors.push(d); this.saving = false; this.closeForm(); },
        error: () => (this.saving = false),
      });
    }
  }

  delete(id: number) {
    if (!confirm('Delete this doctor? This cannot be undone.')) return;
    this.doctorService.deleteDoctor(id).subscribe(() => {
      this.doctors = this.doctors.filter(d => d.id !== id);
    });
  }
}
