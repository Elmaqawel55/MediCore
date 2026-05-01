import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NavbarComponent } from '../../../shared/components/navbar.component';
import { DoctorService, Doctor } from '../../../core/services/doctor.service';

@Component({
  selector: 'app-doctor-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, NavbarComponent],
  templateUrl: './doctor-list.component.html',
  styleUrls: ['./doctor-list.component.css'],
})
export class DoctorListComponent implements OnInit {
  doctors: Doctor[] = [];
  filtered: Doctor[] = [];
  search = '';
  specialty = '';
  specialties: string[] = [];
  loading = true;

  constructor(private doctorService: DoctorService) {}

  ngOnInit(): void {
    this.doctorService.getDoctors().subscribe({
      next: (data) => {
        this.doctors = data;
        this.filtered = data;
        this.specialties = [...new Set(data.map((d) => d.specialty))];
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  filter(): void {
    this.filtered = this.doctors.filter((d) => {
      const matchSearch =
        !this.search || d.name.toLowerCase().includes(this.search.toLowerCase());
      const matchSpec = !this.specialty || d.specialty === this.specialty;
      return matchSearch && matchSpec;
    });
  }

  clearFilters(): void {
    this.search = '';
    this.specialty = '';
    this.filtered = this.doctors;
  }
}
