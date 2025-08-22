import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { interopSignal, interopSubject } from '@interop-messaging';

@Component({
  selector: 'app-aside',
  imports: [],
  templateUrl: './aside.html',
  styleUrl: './aside.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Aside {

  title = interopSubject('MAIN.title', "Aside");
  title2 = interopSignal('MAIN.title', "Aside");

}
