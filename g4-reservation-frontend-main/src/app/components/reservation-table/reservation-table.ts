import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Reservation } from '../../models/reservation';
import { ReservationService } from '../../services/reservation-service';

@Component({
  selector: 'app-reservation-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  templateUrl: './reservation-table.html',
  styleUrl: './reservation-table.css',
})
export class ReservationTableComponent implements OnInit {
  private reservationService = inject(ReservationService);
  private readonly destroyRef = inject(DestroyRef);

  readonly reservations = signal<Reservation[]>([]);
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');
  readonly hasReservations = computed(() => this.reservations().length > 0);
  readonly isEmpty = computed(() => !this.isLoading() && !this.hasReservations());

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.reservationService
      .getAllReservations()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (reservations) => {
          this.reservations.set(reservations);
          this.isLoading.set(false);
        },
        error: () => {
          this.errorMessage.set('No se pudieron cargar las reservas.');
          this.isLoading.set(false);
        },
      });
  }

  cancelReservation(id: number): void {
    this.reservationService
      .cancelReservation(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.reservations.update((currentReservations) =>
            currentReservations.filter((reservation) => reservation.id !== id),
          );
        },
        error: () => {
          this.errorMessage.set('No se pudo cancelar la reserva.');
        },
      });
  }
}
