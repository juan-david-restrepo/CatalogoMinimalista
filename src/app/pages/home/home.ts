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
  subcategorias = signal<string[]>([]);
  subcategoriaActiva = signal<string | null>(null);
  whatsapp = 'https://wa.me/573217723086?text=';

  secciones: Seccion[] = [
    { id: 'todos', nombre: 'Todos' },
    { id: 'descanso', nombre: 'Descanso', categoriaId: 1 },
    { id: 'sala', nombre: 'Sala', categoriaId: 2 },
    { id: 'comedor', nombre: 'Comedor', categoriaId: 3 },
    { id: 'oficina', nombre: 'Oficina y decoracion', categoriaId: 4 },
  ];

  constructor(private productosService: ProductosService) {}

  ngOnInit() {
    this.cargarSubcategorias();
    this.cargarProductos();
  }

  cargarProductos(subcategoria?: string | null) {
    const seccion = this.seccionActiva();
    const s = this.secciones.find(x => x.id === seccion);
    const page = this.pagination().page;
    const sub = subcategoria || s?.subcategoria;

    this.productosService.getCatalogo(
      page,
      24,
      s?.categoriaId,
      sub || undefined
    ).subscribe(data => {
      this.categorias.set(data.categorias);
      this.productos.set(data.productos);
      this.pagination.set(data.pagination);
    });
  }

  cargarSubcategorias() {
    const seccion = this.seccionActiva();
    const s = this.secciones.find(x => x.id === seccion);
    if (!s?.categoriaId) {
      this.subcategorias.set([]);
      return;
    }

    this.productosService.getCatalogo(
      1,
      100,
      s.categoriaId
    ).subscribe(data => {
      this.extraerSubcategorias(data.productos);
    });
  }

  private extraerSubcategorias(productos: Producto[]) {
    const unique = new Set<string>();
    productos.forEach(p => {
      if (p.subcategoria) {
        unique.add(p.subcategoria);
      }
    });
    this.subcategorias.set(Array.from(unique).sort());
  }

  goToSeccion(id: string) {
    this.seccionActiva.set(id);
    this.subcategoriaActiva.set(null);
    this.pagination.update(p => ({ ...p, page: 1 }));
    this.cargarSubcategorias();
    this.cargarProductos();
    this.scrollToProductos();
  }

  goToSubcategoria(sub: string) {
    this.subcategoriaActiva.set(sub);
    this.pagination.update(p => ({ ...p, page: 1 }));
    this.cargarProductos(sub);
    this.scrollToProductos();
  }

  private scrollToProductos() {
    const el = document.getElementById('productos');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  getLink(producto: Producto): string {
    return `${this.whatsapp}Hola,%20me%20interesa%20${encodeURIComponent(producto.nombre)}`;
  }

  getMedidas(producto: Producto): string {
    return producto.medidas || 'Consultar';
  }

  formatearSubcategoria(sub: string): string {
    return sub.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  tieneSiguiente(): boolean {
    return this.pagination().page < this.pagination().totalPages;
  }

  tieneAnterior(): boolean {
    return this.pagination().page > 1;
  }

  siguientePagina() {
    if (this.tieneSiguiente()) {
      this.pagination.update(p => ({ ...p, page: p.page + 1 }));
      this.cargarProductos();
      this.scrollToProductos();
    }
  }

  anteriorPagina() {
    if (this.tieneAnterior()) {
      this.pagination.update(p => ({ ...p, page: p.page - 1 }));
      this.cargarProductos();
      this.scrollToProductos();
    }
  }
}