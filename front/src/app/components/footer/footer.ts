import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';


@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  selector: 'app-footer',
  styleUrl: './footer.css',
  templateUrl: './footer.html',
})
export class FooterComponent {
  protected readonly anio = new Date().getFullYear();
  readonly #sanitizer = inject(DomSanitizer);
  protected readonly direccion = 'Artigas 1251, 50000 Salto, Uruguay';

   // La URL es fija (no viene de usuario ni de la api), por eso es seguro confiar en ella.
  protected readonly mapaUrl = this.#sanitizer.bypassSecurityTrustResourceUrl(
    `https://www.google.com/maps?q=${encodeURIComponent(this.direccion)}&output=embed`,
  );
  
}