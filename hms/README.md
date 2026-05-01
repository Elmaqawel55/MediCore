# MediCore HMS — Hospital Management System

A full-featured Angular 20 Hospital Management System with role-based access control.

---

## 🚀 Quick Start

### 1. Install Angular CLI (if not already)
```bash
npm install -g @angular/cli
```

### 2. Install project dependencies
```bash
npm install
```

### 3. Start the mock API (Terminal 1)
```bash
npx json-server --watch db.json --port 3000
```

### 4. Start the Angular app (Terminal 2)
```bash
ng serve --open
```

App runs at: **http://localhost:4200**
API runs at: **http://localhost:3000**

---

## 🔐 Demo Login Credentials

| Role    | Email              | Password    | Redirects To         |
|---------|--------------------|-------------|----------------------|
| Admin   | admin@hms.com      | admin123    | /admin/dashboard     |
| Doctor  | doctor@hms.com     | doctor123   | /doctor/prescriptions|
| Patient | patient@hms.com    | patient123  | /patient/profile     |

---

## 🛣️ Routes

| Path                    | Access        | Description                  |
|-------------------------|---------------|------------------------------|
| /login                  | Public        | Sign in                      |
| /register               | Public        | Create account               |
| /doctors                | Public        | Browse all doctors           |
| /doctors/:id            | Public        | Doctor profile               |
| /patient/profile        | Patient only  | View & edit profile          |
| /appointments/book      | Patient only  | Book appointment             |
| /appointments           | Auth required | List appointments            |
| /patient/prescriptions  | Patient only  | View prescriptions           |
| /doctor/prescriptions   | Doctor only   | Manage prescriptions         |
| /admin/dashboard        | Admin only    | Stats overview               |
| /admin/doctors          | Admin only    | CRUD doctors                 |
| /admin/patients         | Admin only    | CRUD patients                |
| /admin/appointments     | Admin only    | Manage all appointments      |

---

## 📦 Tech Stack

- **Angular 20** — standalone components, lazy loading
- **Reactive Forms** — login, register, booking, prescriptions
- **Angular Router** — with AuthGuard + RoleGuard
- **json-server** — mock REST API
- **RxJS** — forkJoin for dashboard, HTTP calls

---

## 📁 Project Structure

```
src/app/
  core/
    services/         auth, doctor, patient, appointment, prescription
    guards/           auth.guard, role.guard
  shared/
    components/       navbar
  features/
    auth/             login, register
    doctors/          doctor-list, doctor-detail
    patients/         profile
    appointments/     booking, list
    prescriptions/    doctor, patient
    admin/            dashboard, doctors, patients, appointments
```
