import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
})
export class NavbarComponent {
  menuOpen = false;

  constructor(public auth: AuthService) {}

  get role() { return this.auth.getRole(); }
  get user() { return this.auth.getCurrentUser(); }

  logout() { this.auth.logout(); }
  toggle() { this.menuOpen = !this.menuOpen; }
}
