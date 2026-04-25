import { Routes } from '@angular/router';
import { ReservationTableComponent } from './components/reservation-table/reservation-table';
import { ReservationFormComponent } from './components/reservation-form/reservation-form';

export const routes: Routes = [
    {
        path: "",
        redirectTo: "reservas",
        pathMatch: "full"
    },
    {
        path: "reservas",
        component: ReservationTableComponent
    },
    {
        path: "reservas/new",
        component: ReservationFormComponent
    }
];
