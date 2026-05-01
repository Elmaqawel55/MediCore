import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Prescription {
  id?: number;
  doctorId: number;
  patientId: number;
  doctorName?: string;
  patientName?: string;
  appointmentId?: number;
  date: string;
  diagnosis: string;
  medications: Medication[];
  instructions?: string;
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

@Injectable({ providedIn: 'root' })
export class PrescriptionService {
  private baseUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  getPrescriptions(): Observable<Prescription[]> {
    return this.http.get<Prescription[]>(`${this.baseUrl}/prescriptions`);
  }

  getPrescriptionsByDoctor(doctorId: number): Observable<Prescription[]> {
    return this.http.get<Prescription[]>(`${this.baseUrl}/prescriptions?doctorId=${doctorId}`);
  }

  getPrescriptionsByPatient(patientId: number): Observable<Prescription[]> {
    return this.http.get<Prescription[]>(`${this.baseUrl}/prescriptions?patientId=${patientId}`);
  }

  addPrescription(prescription: Prescription): Observable<Prescription> {
    return this.http.post<Prescription>(`${this.baseUrl}/prescriptions`, prescription);
  }

  deletePrescription(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/prescriptions/${id}`);
  }
}
