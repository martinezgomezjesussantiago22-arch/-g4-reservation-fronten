import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-toast-message',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './toast-message.html',
  styleUrl: './toast-message.css',
})
export class ToastMessageComponent {
  readonly message = input.required<string>();
  readonly closeLabel = input('Cerrar notificacion');
  readonly closed = output<void>();

  onClose(): void {
    this.closed.emit();
  }
}
