import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductosService } from '../../services/productos.service';
import { Categoria, Producto, Pagination } from '../../models/producto.model';

interface Seccion {
  id: string;
  nombre: string;
  categoriaId?: number;
  subcategoria?: string;
}

@Component({
  selector: 'app-home',
  imports: [CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {
  categorias = signal<Categoria[]>([]);
  productos = signal<Producto[]>([]);
  pagination = signal<Pagination>({ page: 1, limit: 24, total: 0, totalPages: 0 });
  seccionActiva = signal<string>('todos');
  whatsapp = 'https://wa.me/573217723086?text=';

  secciones: Seccion[] = [
    { id: 'todos', nombre: 'Todos' },
    { id: 'sofas', nombre: 'Sofás', categoriaId: 2, subcategoria: 'sofas' },
    { id: 'sala', nombre: 'Sala', categoriaId: 2 },
    { id: 'comedores', nombre: 'Comedores', categoriaId: 3, subcategoria: 'comedores' },
    { id: 'sillas-comedor', nombre: 'Sillas Comedor', categoriaId: 3, subcategoria: 'sillas_comedor' },
    { id: 'descanso', nombre: 'Descanso', categoriaId: 1 },
    { id: 'oficina', nombre: 'Oficina', categoriaId: 4 },
  ];

  constructor(private productosService: ProductosService) {}

  ngOnInit() {
    this.cargarProductos();
  }

  cargarProductos() {
    const seccion = this.seccionActiva();
    const s = this.secciones.find(x => x.id === seccion);
    const page = this.pagination().page;

    this.productosService.getCatalogo(
      page,
      24,
      s?.categoriaId,
      s?.subcategoria
    ).subscribe(data => {
      this.categorias.set(data.categorias);
      this.productos.set(data.productos);
      this.pagination.set(data.pagination);
    });
  }

  goToSeccion(id: string) {
    this.seccionActiva.set(id);
    this.pagination.update(p => ({ ...p, page: 1 }));
    this.cargarProductos();
    const el = document.getElementById('productos');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  siguientePagina() {
    if (this.tieneSiguiente()) {
      this.pagination.update(p => ({ ...p, page: p.page + 1 }));
      this.cargarProductos();
      this.scrollTop();
    }
  }

  anteriorPagina() {
    if (this.tieneAnterior()) {
      this.pagination.update(p => ({ ...p, page: p.page - 1 }));
      this.cargarProductos();
      this.scrollTop();
    }
  }

  private scrollTop() {
    const el = document.getElementById('productos');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  getLink(producto: Producto): string {
    return `${this.whatsapp}Hola,%20me%20interesa%20${encodeURIComponent(producto.nombre)}`;
  }

  getMedidas(producto: Producto): string {
    return producto.medidas || 'Consultar';
  }

  tieneSiguiente(): boolean {
    return this.pagination().page < this.pagination().totalPages;
  }

  tieneAnterior(): boolean {
    return this.pagination().page > 1;
  }
}