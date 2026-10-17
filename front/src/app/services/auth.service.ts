import { inject, Service, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';

@Service()
export class AuthService {
  readonly #baseUrl = environment.apiUrl + '/auth';
  readonly #httpClient = inject(HttpClient);
  readonly #token = signal<string | null>(null);
}
