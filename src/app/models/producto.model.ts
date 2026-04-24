export interface Categoria {
  id: number;
  nombre: string;
  descripcion: string;
  imagen: string;
}

export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  imagen: string;
  descripcion: string;
  medidas: string;
  material: string;
  categoria_id: number;
  subcategoria: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CatalogoResponse {
  categorias: Categoria[];
  productos: Producto[];
  pagination: Pagination;
}