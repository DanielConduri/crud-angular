import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { invoiceHistoryResponse } from 'src/app/core/models/productos';
import { ProductosService } from 'src/app/core/services/productos.service';
import { ThemeService } from 'src/app/core/services/theme.service';

type InvoiceRecord = invoiceHistoryResponse['body']['facturas'][number];

@Component({
  selector: 'app-historial-facturas',
  templateUrl: './historial-facturas.component.html',
  styleUrls: ['./historial-facturas.component.css']
})
export class HistorialFacturasComponent implements OnInit, OnDestroy {
  readonly pageSize = 20;
  invoices: InvoiceRecord[] = [];
  page = 1;
  total = 0;
  totalPages = 0;
  isLoading = true;
  darkMode: boolean;
  errorMessage = '';
  expandedInvoiceId: number | null = null;
  private readonly destroy$ = new Subject<void>();

  constructor(
    private productosService: ProductosService,
    private theme: ThemeService,
    private router: Router
  ) {
    this.darkMode = this.theme.isDarkMode;
  }

  ngOnInit(): void {
    this.loadInvoices();
  }

  toggleTheme(): void {
    this.darkMode = this.theme.toggle();
  }

  goToBilling(): void {
    this.router.navigate(['/facturar']);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.page) {
      this.page = page;
      this.expandedInvoiceId = null;
      this.loadInvoices();
    }
  }

  toggleDetails(invoiceId: number): void {
    this.expandedInvoiceId = this.expandedInvoiceId === invoiceId ? null : invoiceId;
  }

  private loadInvoices(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.productosService.getInvoices(this.page, this.pageSize)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: invoiceHistoryResponse) => {
          this.invoices = response.body.facturas;
          this.page = response.body.page;
          this.total = response.body.total;
          this.totalPages = response.body.totalPages;
        },
        error: (error: HttpErrorResponse) => {
          console.error('Error al consultar el historial de facturas:', error);
          this.errorMessage = error.error?.message || 'No se pudo cargar el historial de facturas.';
          this.isLoading = false;
        },
        complete: () => {
          this.isLoading = false;
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
