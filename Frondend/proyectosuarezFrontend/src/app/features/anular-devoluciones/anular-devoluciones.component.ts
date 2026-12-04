import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AnularDevolucionesService } from './services/anular-devoluciones.service';
import { DevolucionResponse } from '../devoluciones/models/devolucion.model';

@Component({
  selector: 'app-anular-devoluciones',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './anular-devoluciones.component.html',
  styleUrl: './anular-devoluciones.component.css',
})
export class AnularDevolucionesComponent implements OnInit, OnDestroy {
  Math = Math;
  devoluciones: DevolucionResponse[] = [];

  devolucionSeleccionada: DevolucionResponse | null = null;

  // FILTROS
  filtroFechaInicio: string = '';
  filtroFechaFin: string = '';
  filtroEstudiante: string = '';

  estadoFiltro: number | null = 1;

  // PAGINACIÓN
  paginaActual: number = 1;
  registrosPorPagina: number = 10;

  // MODALES Y NOTIFICACIONES
  mostrarConfirmacion: boolean = false;
  mostrarToast: boolean = false;

  mensajeToast: string = '';
  tipoToast: 'success' | 'warning' | 'info' = 'info';

  cargando: boolean = false;

  private toastTimeout: ReturnType<typeof setTimeout> | undefined;

  constructor(private anularService: AnularDevolucionesService) {}

  ngOnInit(): void {
    this.cargarDevoluciones();
  }

  ngOnDestroy(): void {
    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }
  }

  // LISTAR DEVOLUCIONES
  cargarDevoluciones(): void {
    this.cargando = true;

    this.anularService.listar(this.estadoFiltro).subscribe({
      next: (data) => {
      this.devoluciones = [...data].reverse();

        this.paginaActual = 1;
        this.devolucionSeleccionada = null;
        this.cargando = false;
      },

      error: (err) => {
        console.error('Error al cargar devoluciones:', err);

        this.showToast('No se pudieron cargar las devoluciones', 'warning');

        this.cargando = false;
      },
    });
  }

  // FILTRAR DEVOLUCIONES
  get devolucionesFiltradas(): DevolucionResponse[] {
    return this.devoluciones.filter((d) => {
      const nombre = (d.nombreEstudiante || '').toLowerCase();

      const coincideEstudiante = nombre.includes(this.filtroEstudiante.trim().toLowerCase());

      const coincideFechaInicio = !this.filtroFechaInicio || d.fecha >= this.filtroFechaInicio;

      const coincideFechaFin = !this.filtroFechaFin || d.fecha <= this.filtroFechaFin;

      return coincideEstudiante && coincideFechaInicio && coincideFechaFin;
    });
  }

  // TOTAL DE PÁGINAS
  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.devolucionesFiltradas.length / this.registrosPorPagina));
  }

  // NÚMEROS DE PÁGINAS
  get paginas(): number[] {
    return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
  }

  // DEVOLUCIONES DE LA PÁGINA ACTUAL
  get devolucionesPaginadas(): DevolucionResponse[] {
    const inicio = (this.paginaActual - 1) * this.registrosPorPagina;

    return this.devolucionesFiltradas.slice(inicio, inicio + this.registrosPorPagina);
  }

  // PRIMER REGISTRO MOSTRADO
  get desdeRegistro(): number {
    return this.devolucionesFiltradas.length === 0
      ? 0
      : (this.paginaActual - 1) * this.registrosPorPagina + 1;
  }

  // ÚLTIMO REGISTRO MOSTRADO
  get hastaRegistro(): number {
    return Math.min(this.paginaActual * this.registrosPorPagina, this.devolucionesFiltradas.length);
  }

  // IR A UNA PÁGINA
  irAPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
      this.devolucionSeleccionada = null;
    }
  }

  // VOLVER A LA PRIMERA PÁGINA
  irAPrimeraPagina(): void {
    this.paginaActual = 1;
    this.devolucionSeleccionada = null;
  }

  // CAMBIAR ESTADO
  cambiarFiltroEstado(estado: number | null): void {
    this.estadoFiltro = estado;

    this.paginaActual = 1;
    this.devolucionSeleccionada = null;

    this.cargarDevoluciones();
  }

  // SELECCIONAR DEVOLUCIÓN
  seleccionarDevolucion(d: DevolucionResponse): void {
    this.devolucionSeleccionada = d;
  }

  // ABRIR CONFIRMACIÓN
  abrirConfirmacionAnular(): void {
    if (!this.devolucionSeleccionada) {
      this.showToast('Debe seleccionar una devolución', 'warning');
      return;
    }

    if (this.devolucionSeleccionada.estado === 0) {
      this.showToast('Esta devolución ya está anulada', 'warning');
      return;
    }

    this.mostrarConfirmacion = true;
  }

  // CONFIRMAR ANULACIÓN
  confirmarAnular(): void {
    if (!this.devolucionSeleccionada) {
      return;
    }

    const codip = this.devolucionSeleccionada.codip;

    this.anularService.anular(codip).subscribe({
      next: () => {
        this.showToast('Devolución anulada correctamente', 'success');

        this.mostrarConfirmacion = false;
        this.devolucionSeleccionada = null;

        this.cargarDevoluciones();
      },

      error: (err) => {
        console.error('Error al anular:', err);

        this.showToast(
          'Error: ' + (err.error?.message || 'No se pudo anular la devolución'),
          'warning',
        );

        this.mostrarConfirmacion = false;
      },
    });
  }

  // MOSTRAR TOAST
  showToast(mensaje: string, tipo: 'success' | 'warning' | 'info' = 'info'): void {
    this.mensajeToast = mensaje;
    this.tipoToast = tipo;
    this.mostrarToast = true;

    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }

    this.toastTimeout = setTimeout(() => {
      this.mostrarToast = false;
    }, 3000);
  }
}
