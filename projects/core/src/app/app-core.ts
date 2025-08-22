import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterOutlet } from '@angular/router';
import {
  MessagingService,
  interopReadOnlySignal,
  interopSignal,
} from '@interop-messaging';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MatButtonModule],
  templateUrl: './app-core.html',
  styleUrl: './app-core.scss',
  providers: [MessagingService],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppCore {
  title = interopSignal('MAIN.title', '');
  countries = interopReadOnlySignal('MAIN.countries', []);
  countriesFlat = computed(() => this.countries().join(' - '));

  resetTitle() {
    this.title.set('Resetted');
  }
}
