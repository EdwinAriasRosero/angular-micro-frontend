import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule } from '@angular/router';
import { MessagingService, interopSignal } from '@interop-messaging';
import { MicroFrontend } from './micro-frontend/micro-frontend';
import { routes } from './app.routes';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  imports: [RouterModule, MatButtonModule, MicroFrontend, FormsModule],
  providers: [MessagingService],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  routes = routes;

  title = interopSignal('MAIN.title', 'Change to react in multiple urls', { main: true });
  countries = interopSignal<string[]>('MAIN.countries', [], { main: true });

  countriesApi = httpResource(() => 'https://api.first.org/data/v1/countries', {
    parse(value: any) {
      return (
        Object.values(value.data).map(
          (entry: any) => entry.country as string
        ) ?? []
      );
    },
    defaultValue: [],
  });

  constructor() {
    effect(() => {
      this.countries.set(this.countriesApi.value());
    });

    effect(() => {
      console.log('title', this.title());
    });
  }
}
