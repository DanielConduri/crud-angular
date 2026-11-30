import { Component, OnDestroy, OnInit } from '@angular/core';
import { dataProductos, productosModel } from 'src/app/core/models/productos';
import { ProductosService } from 'src/app/core/services/productos.service';
import { ThemeService } from 'src/app/core/services/theme.service';
import { Subject, takeUntil } from 'rxjs';
import { Router } from '@angular/router';



@Component({
  selector: 'app-productos',
  templateUrl: './productos.component.html',
  styleUrls: ['./productos.component.css']
})
export class ProductosComponent implements OnInit, OnDestroy {

  readonly pageSize = 12;
  products: dataProductos[] = [];
  filteredProducts: dataProductos[] | null = null;
  currentPage = 1;
  isLoading = true;
  loadError = false;
  darkMode: boolean;
  private destroy$ = new Subject<void>();

  constructor(
    private srvProductos: ProductosService,
    private router: Router,
    private theme: ThemeService
  ) {
    this.darkMode = this.theme.isDarkMode;
  }

  toggleTheme(): void {
    this.darkMode = this.theme.toggle();
  }

  ngOnInit(): void {
    this.getProducts();
  }

  get activeProducts(): dataProductos[] {
    return (this.filteredProducts ?? this.products)
      .filter(product => product.str_producto_estado === 'ACTIVO');
  }

  get paginatedProducts(): dataProductos[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.activeProducts.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.activeProducts.length / this.pageSize));
  }

  get firstVisibleProduct(): number {
    return this.activeProducts.length ? (this.currentPage - 1) * this.pageSize + 1 : 0;
  }

  get lastVisibleProduct(): number {
    return Math.min(this.currentPage * this.pageSize, this.activeProducts.length);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  onClickItem(productName: string, productCode: string) {
    const slug = this.slugify(productName);
    this.router.navigate(['/descripcion', slug], { queryParams: { code: productCode } });
  }

  slugify(text: string): string {
    return text
      .toLowerCase()
      .replace(/ /g, '-')
      .replace(/[^\w-]+/g, '');
  }

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value.trim();
    this.currentPage = 1;

    if (value.length < 3) {
      this.filteredProducts = null;
      return;
    }

    this.srvProductos.getFindProductos(value)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: productosModel) => {
          this.filteredProducts = data.body ?? [];
        },
        error: (err) => {
          console.error('Error al buscar productos', err);
        }
      });
  }

  getProducts(): void {
    this.srvProductos.getProductos({ route: 1 })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: productosModel) => {
          this.products = data.body ?? [];
          this.currentPage = 1;
          this.isLoading = false;
          this.loadError = false;
        },
        error: (err) => {
          console.error('Error al obtener los productos', err);
          this.isLoading = false;
          this.loadError = true;
        }
      });
  }

  redirectToWhatsApp(): void {
    const phoneNumber = '593968857043';
    const message = 'Hola me gustaría más información';
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
