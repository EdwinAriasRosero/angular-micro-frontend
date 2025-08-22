import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { interopSignal, Messaging } from '@interop-messaging';

@Component({
  selector: 'app-card',
  imports: [MatCardModule, MatButtonModule, Messaging],
  templateUrl: './card.html',
  styleUrl: './card.scss'
})
export class Card {

  title = interopSignal('MAIN.title', '');

}
