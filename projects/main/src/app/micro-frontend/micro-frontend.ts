import { Component, input } from '@angular/core';
import { Messaging } from '@interop-messaging';

@Component({
  selector: 'app-micro-frontend',
  imports: [Messaging],
  template: '<lib-messaging [src]="url()" />',
  styleUrl: './micro-frontend.scss'
})
export class MicroFrontend {

  url = input('');

}
