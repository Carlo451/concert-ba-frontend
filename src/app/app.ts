import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './layout/header.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent],
  template: `
    <div class="relative min-h-screen">
      <app-header />
      <main class="relative z-10">
        <router-outlet />
      </main>
      <footer
        class="relative z-10 max-w-6xl mx-auto px-6 py-10 text-center text-xs text-[var(--color-stage-muted)]"
      >
        Resonance — bachelor thesis prototype · built with Angular &amp; Tailwind
      </footer>
    </div>
  `,
})
export class App {}
