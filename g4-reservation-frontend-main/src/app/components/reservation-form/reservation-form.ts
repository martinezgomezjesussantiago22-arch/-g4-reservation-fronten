import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ReservationService } from '../../services/reservation-service';
import { ToastMessageComponent } from '../toast-message/toast-message';

@Component({
  selector: 'app-reservation-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, ToastMessageComponent],
  templateUrl: './reservation-form.html',
  styleUrl: './reservation-form.css',
})
export class ReservationFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly reservationService = inject(ReservationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);

  readonly reservationCreated = output<void>();
  readonly isSaving = signal(false);
  readonly errorMessage = signal('');
  readonly showErrorToast = computed(() => this.errorMessage().length > 0);
  readonly availableServices = [
    'Mantenimiento preventivo',
    'Formateo e instalacion de sistema operativo',
    'Actualizacion de hardware',
    'Diagnostico y reparacion de fallas',
    'Limpieza fisica interna del equipo',
    'Respaldo y recuperacion de datos',
  ];

  readonly reservationForm = this.fb.nonNullable.group({
    nombreCliente: ['', [Validators.required]],
    fecha: ['', [Validators.required]],
    hora: ['', [Validators.required]],
    servicio: ['', [Validators.required]],
  });

  onSubmit(): void {
    this.reservationForm.markAllAsTouched();
    if (this.reservationForm.invalid || this.isSaving()) {
      return;
    }

    const formValue = this.reservationForm.getRawValue();
    this.isSaving.set(true);
    this.errorMessage.set('');

    this.reservationService
      .createReservation({
        clientName: formValue.nombreCliente,
        date: formValue.fecha,
        time: formValue.hora,
        service: formValue.servicio,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.isSaving.set(false);
          this.reservationForm.reset();
          this.reservationCreated.emit();
          void this.router.navigate(['/reservas']);
        },
        error: (error: unknown) => {
          this.isSaving.set(false);
          this.errorMessage.set(this.resolveErrorMessage(error));
        },
      });
  }

  closeToast(): void {
    this.errorMessage.set('');
  }

  private resolveErrorMessage(error: unknown): string {
    if (typeof error === 'object' && error !== null && 'error' in error) {
      const backendError = error.error;
      if (typeof backendError === 'string' && backendError.trim().length > 0) {
        return backendError;
      }
      if (typeof backendError === 'object' && backendError !== null && 'message' in backendError) {
        const message = backendError.message;
        if (typeof message === 'string' && message.trim().length > 0) {
          return message;
        }
      }
    }

    return 'Ocurrio un error al guardar la reserva. Intenta de nuevo.';
  }
}
