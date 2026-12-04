import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PrestamosService } from './services/prestamos.service';
import { PersonasService } from '../personal/services/personas.service';
import { EjemplaresService } from '../ejemplares/services/ejemplares.service';
import { Prestamo } from './models/prestamo.model';
import { Persona } from '../../core/models/persona.model';
import { Ejemplar } from '../ejemplares/models/ejemplar.model';

@Component({
  selector: 'app-prestamos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './prestamos.component.html',
  styleUrl: './prestamos.component.css',
})
export class PrestamosComponent implements OnInit {
  prestamos: Prestamo[] = [];
  estudiantes: Persona[] = [];
  ejemplaresDisponibles: Ejemplar[] = [];

  prestamoSeleccionado: Prestamo | null = null;

  mostrarModalCrear: boolean = false;
  mostrarConfirmacion: boolean = false;
  mostrarModalEliminar: boolean = false;

  mensajeConfirmacion: string = '';
  accionConfirmar: (() => void) | null = null;

  estadoFiltro: number | null = 1;
  filtroFechaInicio: string = '';
  filtroFechaFin: string = '';
  filtroEstudiante: string = '';

  // PAGINACIÓN AUTOMÁTICA
  paginaActual: number = 1;
  registrosPorPagina: number = 15;

  formPrestamo: any = {
    fecha: new Date().toISOString().split('T')[0],
    fini: '',
    ffin: '',
    tipopres: 1,
    codper: null,
    ejemplaresIds: [],
  };

  ejemplarTemporal: number | null = null;

  // NOTIFICACIONES
  mostrarToast: boolean = false;
  mensajeToast: string = '';
  tipoToast: 'success' | 'warning' | 'info' = 'info';
  private toastTimeout: any;

  constructor(
    private prestamosService: PrestamosService,
    private personasService: PersonasService,
    private ejemplaresService: EjemplaresService,
  ) {}

  ngOnInit(): void {
    this.cargarPrestamos();

    this.personasService.listarConCi().subscribe((data) => {
      this.estudiantes = data;
    });

    this.cargarEjemplaresDisponibles();
  }

  // CARGAR PRÉSTAMOS
  cargarPrestamos(): void {
    this.prestamosService
      .listarFiltrado(
        this.estadoFiltro === null ? undefined : this.estadoFiltro,
        this.filtroFechaInicio,
        this.filtroFechaFin,
        this.filtroEstudiante,
      )
      .subscribe((data) => {
        this.prestamos = data;
        this.paginaActual = 1;
        this.prestamoSeleccionado = null;
      });
  }

  // TOTAL DE PÁGINAS
  get totalPaginas(): number {
    return Math.ceil(this.prestamos.length / this.registrosPorPagina);
  }

  // GENERAR PÁGINAS AUTOMÁTICAMENTE
  get paginas(): number[] {
    return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
  }

  // PRÉSTAMOS DE LA PÁGINA ACTUAL
  get prestamosPaginados(): Prestamo[] {
    const inicio = (this.paginaActual - 1) * this.registrosPorPagina;

    return this.prestamos.slice(inicio, inicio + this.registrosPorPagina);
  }

  // CAMBIAR DE PÁGINA
  irAPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
      this.prestamoSeleccionado = null;
    }
  }

  cargarEjemplaresDisponibles(): void {
    this.ejemplaresService.listarDisponibles().subscribe((data) => {
      this.ejemplaresDisponibles = data;
    });
  }

  seleccionarPrestamo(p: Prestamo): void {
    this.prestamoSeleccionado = p;
  }

  // MOSTRAR NOTIFICACIONES
  showToast(mensaje: string, tipo: 'success' | 'warning' | 'info' = 'info'): void {
    this.mensajeToast = mensaje;
    this.tipoToast = tipo;
    this.mostrarToast = true;

    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }

    this.toastTimeout = setTimeout(() => (this.mostrarToast = false), 3000);
  }

  // ABRIR MODAL CREAR
  abrirCrear(): void {
    this.formPrestamo = {
      fecha: new Date().toISOString().split('T')[0],
      fini: new Date().toISOString().split('T')[0],
      ffin: '',
      tipopres: 1,
      codper: null,
      ejemplaresIds: [],
    };

    this.ejemplarTemporal = null;
    this.mostrarModalCrear = true;
  }

  agregarEjemplar(): void {
    if (
      this.ejemplarTemporal !== null &&
      this.ejemplarTemporal !== undefined &&
      !this.formPrestamo.ejemplaresIds.includes(this.ejemplarTemporal)
    ) {
      this.formPrestamo.ejemplaresIds.push(this.ejemplarTemporal);
      this.ejemplarTemporal = null;
    }
  }

  quitarEjemplar(id: number): void {
    this.formPrestamo.ejemplaresIds = this.formPrestamo.ejemplaresIds.filter(
      (e: number) => e !== id,
    );
  }

  // GUARDAR PRÉSTAMO
  guardarPrestamo(): void {
    if (
      this.formPrestamo.codper === null ||
      this.formPrestamo.codper === undefined ||
      this.formPrestamo.codper === ''
    ) {
      this.showToast('Falta seleccionar un Estudiante válido', 'warning');
      return;
    }

    if (!this.formPrestamo.ejemplaresIds || this.formPrestamo.ejemplaresIds.length === 0) {
      this.showToast('Falta agregar al menos un Ejemplar', 'warning');
      return;
    }

    this.mensajeConfirmacion = '¿Seguro de registrar este préstamo?';

    this.accionConfirmar = () => {
      this.prestamosService.crear(this.formPrestamo).subscribe({
        next: () => {
          this.mostrarModalCrear = false;
          this.mostrarConfirmacion = false;

          this.showToast('Préstamo registrado correctamente', 'success');

          this.cargarPrestamos();
          this.cargarEjemplaresDisponibles();
        },
        error: (err) => {
          this.showToast(
            'Error del servidor: ' + (err.error?.message || 'No se pudo registrar'),
            'warning',
          );

          this.mostrarConfirmacion = false;
        },
      });
    };

    this.mostrarConfirmacion = true;
  }

  confirmarAccion(): void {
    if (this.accionConfirmar) {
      this.accionConfirmar();
    }
  }

  cancelarConfirmacion(): void {
    this.mostrarConfirmacion = false;
    this.accionConfirmar = null;
  }

  // ELIMINAR PRÉSTAMO
  abrirEliminar(p: Prestamo): void {
    this.prestamoSeleccionado = p;
    this.mostrarModalEliminar = true;
  }

  confirmarEliminar(): void {
    if (this.prestamoSeleccionado) {
      this.prestamosService.darDeBaja(this.prestamoSeleccionado.codip).subscribe({
        next: () => {
          this.showToast('Préstamo dado de baja correctamente', 'success');

          this.mostrarModalEliminar = false;
          this.prestamoSeleccionado = null;

          this.cargarPrestamos();
          this.cargarEjemplaresDisponibles();
        },
        error: (err) => {
          this.showToast(
            'Error al eliminar: ' + (err.error?.message || 'No se pudo eliminar'),
            'warning',
          );

          this.mostrarModalEliminar = false;
        },
      });
    }
  }

  // IMPRIMIR PRÉSTAMO
  imprimirPrestamo(p: Prestamo): void {
    const ventanaImpresion = window.open('', '_blank');

    if (!ventanaImpresion) {
      this.showToast('Por favor, permite las ventanas emergentes para imprimir', 'warning');
      return;
    }

    let detalleHtml = '';

    p.detalle.forEach((d) => {
      const estado = d.estado === 1 ? 'PRESTADO' : 'DEVUELTO';

      detalleHtml += `
        <tr>
          <td style="border: 1px solid #000; padding: 5px;">${d.codinv}</td>
          <td style="border: 1px solid #000; padding: 5px;">${d.tituloEjemplar}</td>
          <td style="border: 1px solid #000; padding: 5px;">${estado}</td>
        </tr>
      `;
    });

    const html = `
      <html>
        <head>
          <title>Comprobante de Préstamo #${p.codip}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h2 { text-align: center; }
            .info { margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th, td { border: 1px solid #000; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
          </style>
        </head>
        <body>
          <h2>BIBLIOTECA - COMPROBANTE DE PRÉSTAMO</h2>
          <div class="info">
            <p><strong>Código de Préstamo:</strong> ${p.codip}</p>
            <p><strong>Estudiante:</strong> ${p.nombreEstudiante}</p>
            <p><strong>Fecha de Préstamo:</strong> ${p.fecha}</p>
            <p><strong>Fecha Inicio:</strong> ${p.fini} | <strong>Fecha Fin:</strong> ${p.ffin}</p>
            <p><strong>Tipo de Préstamo:</strong> ${p.tipopres === 1 ? 'Domicilio' : 'Sala'}</p>
          </div>
          <h3>Detalle de Ejemplares:</h3>
          <table>
            <thead>
              <tr>
                <th>Cód. Inventario</th>
                <th>Título del Ejemplar</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              ${detalleHtml}
            </tbody>
          </table>
          <br><br>
          <p style="text-align: center; margin-top: 50px;">
            ___________________________<br>Firma del Bibliotecario
          </p>
        </body>
      </html>
    `;

    ventanaImpresion.document.write(html);
    ventanaImpresion.document.close();

    ventanaImpresion.onload = () => {
      ventanaImpresion.print();
      ventanaImpresion.close();
    };
  }
}
