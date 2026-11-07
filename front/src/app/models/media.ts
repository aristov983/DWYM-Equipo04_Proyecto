import { environment } from '../../environments/environment';

// La base guarda rutas relativas del dataset (ej: 'videos/0001-2gPfomN.gif').
// Sin el origen delante, el navegador las resuelve contra la URL de la página.
export function urlMedia(ruta: string | null): string | null {
  if (!ruta) return null;
  return /^https?:\/\//.test(ruta) ? ruta : environment.mediaUrl + ruta.replace(/^\/+/, '');
}
