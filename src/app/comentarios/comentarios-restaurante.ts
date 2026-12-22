import { DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { claveDe, Comentario, Comentarios } from '../comentarios';
import { EstrellasPipe } from '../pipes/estrellas-pipe';
import { PluralPipe } from '../pipes/plural-pipe';
import { Restaurante } from '../restaurante';

@Component({
  selector: 'app-comentarios-restaurante',
  imports: [FormsModule, DatePipe, EstrellasPipe, PluralPipe],
  templateUrl: './comentarios-restaurante.html',
  styleUrl: './comentarios-restaurante.css',
})
export class ComentariosRestaurante {
  private servicio = inject(Comentarios);

  restaurante = input.required<Restaurante>();

  comentarios = computed(() => this.servicio.deRestaurante(claveDe(this.restaurante())));

  // Datos del formulario
  nuevo = { nombre: '', email: '', puntuacion: '', texto: '' };

  guardar(f: NgForm) {
    if (f.invalid) return;
    // El email solo se valida: en localStorage no se guardan datos personales
    this.servicio.anadir({
      restaurante: claveDe(this.restaurante()),
      nombre: this.nuevo.nombre.trim(),
      puntuacion: Number(this.nuevo.puntuacion),
      texto: this.nuevo.texto.trim(),
      fecha: new Date().toISOString(),
    });
    f.resetForm({ nombre: '', email: '', puntuacion: '', texto: '' });
  }

  borrar(comentario: Comentario) {
    this.servicio.borrar(comentario);
  }
}
