import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-inicio',
  imports: [RouterLink, DatePipe],
  templateUrl: './inicio.html',
})
export class Inicio {
  protected readonly hoy = new Date();

  protected readonly autores = ['Daniel Badaluta', 'Aingeru Lázaro'];
}
