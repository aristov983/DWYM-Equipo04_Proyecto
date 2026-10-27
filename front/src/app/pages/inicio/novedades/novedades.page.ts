import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminDashboardPage } from '../../admin/admin-dashboard/admin-dashboard.page';

@Component({
  imports: [RouterLink, AdminDashboardPage],
  selector: 'app-novedades',
  styleUrl: './novedades.page.css',
  templateUrl: './novedades.page.html',
})
export class NovedadesPage {
  novedades = [
    { id: 1, titulo: 'Novedad 1' },
    { id: 2, titulo: 'Novedad 2' },
    { id: 3, titulo: 'Novedad 3' },
  ];
}