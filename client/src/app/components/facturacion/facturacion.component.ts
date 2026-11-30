import { Component, OnDestroy, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Subject, takeUntil } from 'rxjs';
import { createInvoiceRequest, dataProductos, invoiceResponse, productosModel } from 'src/app/core/models/productos';
import { ProductosService } from 'src/app/core/services/productos.service';
import { ThemeService } from 'src/app/core/services/theme.service';
import { Router } from '@angular/router';

interface InvoiceCartItem {
  producto: dataProductos;
  cantidad: number;
}

@Component({
  selector: 'app-facturacion',
  templateUrl: './facturacion.component.html',
  styleUrls: ['./facturacion.component.css']
})
export class FacturacionComponent implements OnInit, OnDestroy {
  products: dataProductos[] = [];
  cart: InvoiceCartItem[] = [];
  searchTerm = '';
  cliente = 'Consumidor final';
  isLoading = true;
  isSubmitting = false;
  darkMode: boolean;
  errorMessage = '';
  successMessage = '';
  receipt: invoiceResponse['body'] | null = null;
  private readonly destroy$ = new Subject<void>();

  constructor(
    private productosService: ProductosService,
    private theme: ThemeService,
    private router: Router
  ) {
    this.darkMode = this.theme.isDarkMode;
  }

  ngOnInit(): void {
    this.loadProducts();
  }

  get availableProducts(): dataProductos[] {
    const term = this.searchTerm.trim().toLocaleLowerCase();
    return this.products.filter(product => {
      // if (product.str_producto_estado !== 'ACTIVO' || product.int_producto_cantidad <= 0) {
      //   return false;
      // }

      const searchableText = [
        product.str_producto_nombre,
        product.str_producto_codigo,
        product.str_producto_marca
      ].join(' ').toLocaleLowerCase();
      return !term || searchableText.includes(term);
    });
  }

  get total(): number {
    return this.cart.reduce(
      (sum, line) => sum + this.lineTotal(line.producto, line.cantidad),
      0
    ) / 100;
  }

  lineTotal(product: dataProductos, quantity: number): number {
    return Math.round(product.int_producto_precio * 100) * quantity;
  }

  toggleTheme(): void {
    this.darkMode = this.theme.toggle();
  }

  goBack(): void {
    this.router.navigate(['/lista-productos']);
  }

  printReceipt(): void {
    window.print();
  }

  addToCart(product: dataProductos): void {
    const existing = this.cart.find(line => line.producto.int_producto_id === product.int_producto_id);
    if (existing) {
      // if (existing.cantidad >= product.int_producto_cantidad) {
      //   this.errorMessage = `No hay más unidades disponibles de ${product.str_producto_nombre}.`;
      //   return;
      // }
      existing.cantidad += 1;
    } else {
      this.cart.push({ producto: product, cantidad: 1 });
    }

    // this.cart.push({ producto: product, cantidad: 1 });

    this.errorMessage = '';
    this.successMessage = '';
  }

  updateQuantity(productId: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const line = this.cart.find(item => item.producto.int_producto_id === productId);
    if (!line) {
      return;
    }

    const quantity = Number(input.value);
    if (!Number.isInteger(quantity) || quantity < 1) {
      input.value = String(line.cantidad);
      this.errorMessage = 'La cantidad debe ser un número entero mayor a cero.';
      return;
    }

    if (quantity > line.producto.int_producto_cantidad) {
      input.value = String(line.producto.int_producto_cantidad);
      line.cantidad = line.producto.int_producto_cantidad;
      this.errorMessage = `Solo hay ${line.producto.int_producto_cantidad} unidades disponibles de ${line.producto.str_producto_nombre}.`;
      return;
    }

    line.cantidad = quantity;
    this.errorMessage = '';
    this.successMessage = '';
  }

  removeFromCart(productId: number): void {
    this.cart = this.cart.filter(line => line.producto.int_producto_id !== productId);
    this.errorMessage = '';
    this.successMessage = '';
  }

  createInvoice(): void {
    if (this.isSubmitting || this.cart.length === 0) {
      return;
    }

    const request: createInvoiceRequest = {
      cliente: this.cliente.trim(),
      items: this.cart.map(line => ({
        productoId: line.producto.int_producto_id,
        cantidad: line.cantidad
      }))
    };

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.productosService.createInvoice(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: invoiceResponse) => {
          this.receipt = response.body;
          this.cart = [];
          this.successMessage = response.message;
          const remainingStock = new Map(
            response.body.items.map(item => [item.int_producto_id, item.int_stock_restante])
          );
          this.products = this.products.map(product => ({
            ...product,
            int_producto_cantidad: remainingStock.get(product.int_producto_id) ?? product.int_producto_cantidad
          }));
        },
        error: (error: HttpErrorResponse) => {
          this.isSubmitting = false;
          this.errorMessage = error?.error?.message || 'No se pudo registrar la factura. Intenta nuevamente.';
        },
        complete: () => {
          this.isSubmitting = false;
        }
      });
  }

  startNewInvoice(): void {
    this.receipt = null;
    this.successMessage = '';
    this.errorMessage = '';
    this.cliente = 'Consumidor final';
  }

  private loadProducts(): void {
    this.productosService.getProductos({ route: 2 })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: productosModel) => {
          this.products = response.body ?? [];
          this.isLoading = false;
        },
        error: (error: HttpErrorResponse) => {
          console.error('Error al cargar productos para facturación:', error);
          this.isLoading = false;
          this.errorMessage = 'No se pudo cargar el inventario. Intenta nuevamente más tarde.';
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
