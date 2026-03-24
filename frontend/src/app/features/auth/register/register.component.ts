import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [FormsModule, RouterLink],
    templateUrl: './register.component.html',
    styleUrl: './register.component.scss',
})
export class RegisterComponent {
    readonly auth = inject(AuthService);
    private readonly router = inject(Router);

    username = '';
    email = '';
    password = '';
    passwordConfirm = '';
    readonly error = signal('');
    readonly success = signal('');

    onSubmit(): void {
        this.error.set('');
        this.success.set('');

        if (this.password !== this.passwordConfirm) {
            this.error.set('Las contraseñas no coinciden.');
            return;
        }

        this.auth.register({
            username: this.username,
            email: this.email,
            password: this.password,
            password_confirm: this.passwordConfirm,
        }).subscribe({
            next: () => {
                this.success.set('Cuenta creada exitosamente. Redirigiendo...');
                setTimeout(() => this.router.navigate(['/login']), 1500);
            },
            error: (err) => {
                const detail = err.error;
                if (typeof detail === 'object') {
                    const messages = Object.values(detail).flat();
                    this.error.set(messages.join(' '));
                } else {
                    this.error.set('Error al crear la cuenta.');
                }
            },
        });
    }
}
