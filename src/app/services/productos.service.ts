import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Categoria, Producto, Pagination, CatalogoResponse } from '../models/producto.model';

@Injectable({
  providedIn: 'root'
})
export class ProductosService {
  private api = 'https://catalogobackend.onrender.com/api';

  constructor(private http: HttpClient) {}

  getCatalogo(page: number = 1, limit: number = 24, categoria?: number, subcategoria?: string): Observable<CatalogoResponse> {
    let url = `${this.api}/catalogo?page=${page}&limit=${limit}`;
    if (categoria) url += `&categoria=${categoria}`;
    if (subcategoria) url += `&subcategoria=${subcategoria}`;
    return this.http.get<CatalogoResponse>(url);
  }
}