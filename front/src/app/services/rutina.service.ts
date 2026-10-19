import { HttpClient } from "@angular/common/http";
import { inject, Service } from "@angular/core";
import { environment } from "../../environments/environment";
import { firstValueFrom } from "rxjs";
import { Ejercicio, EjercicioDelDia, RutinaCreate } from "../models/rutina";
import { UrlCodec } from "@angular/common/upgrade";

@Service()
export class RutinaService {
    readonly #httpClient = inject(HttpClient);

    readonly #rutinaUrl = environment.apiUrl + '/rutinas';
    readonly #ejerciciosUrl = environment.apiUrl + '/ejercicios';

    //rutinas
    public async crearRutina(rutina: RutinaCreate) {
        return firstValueFrom(this.#httpClient.post(this.#rutinaUrl, rutina));
    }
    public async getMisRutinas() {
        return firstValueFrom(
            this.#httpClient.get<EjercicioDelDia[]>(`${this.#rutinaUrl}/mis-rutinas`),
        );
    }

    //en base a EjercicioQuerySchema para buscar ejercicios con filtros
    public async buscarEjercicios(filtros?: {
        q?: string;
        parte_cuerpo?: string;
        equipamiento?: string;
        limit?: number;
        offset?: number;
    }) {
        const params = new URLSearchParams();
        for (const [clave, valor] of Object.entries(filtros ?? {})) {
            if (valor !== undefined) params.set(clave, String(valor));
        }
        const query = params.toString();
        return firstValueFrom(
            this.#httpClient.get<Ejercicio[]>(
                query ? `${this.#ejerciciosUrl}?${query}` : this.#ejerciciosUrl,
            ),
        );
    }
}