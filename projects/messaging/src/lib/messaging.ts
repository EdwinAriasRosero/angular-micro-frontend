import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'lib-messaging',
  template: `
    @if (safeSrc) {
    <iframe #content [src]="safeSrc" frameborder="0"></iframe>
    }
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        height: 100%;
      }
    `,
    `
      iframe {
        width: 100%;
        height: 100%;
        border: none;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Messaging<T> {
  protected readonly sanitizer = inject(DomSanitizer);

  src = input.required<string>();
  safeSrc!: SafeResourceUrl;

  constructor() {
    effect(() => {
      if (this.src()) {
        this.safeSrc = this.sanitizer.bypassSecurityTrustResourceUrl(
          this.src()
        );
      }
    });
  }
}
