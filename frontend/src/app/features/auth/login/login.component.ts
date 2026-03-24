import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [FormsModule, RouterLink],
    templateUrl: './login.component.html',
    styleUrl: './login.component.scss',
})
export class LoginComponent {
    readonly auth = inject(AuthService);
    private readonly router = inject(Router);

    username = '';
    password = '';
    readonly error = signal('');

    onSubmit(): void {
        this.error.set('');
        this.auth.login({ username: this.username, password: this.password }).subscribe({
            next: () => this.router.navigate(['/']),
            error: () => this.error.set('Credenciales inválidas. Inténtalo de nuevo.'),
        });
    }
}
