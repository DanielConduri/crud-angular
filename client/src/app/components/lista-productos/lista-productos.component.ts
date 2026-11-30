import { Component, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { DatePipe } from '@angular/common';
import { Layouts } from 'src/app/layout/layout';
import { ModalService } from 'src/app/core/services/modal.service';
import { productosModel } from 'src/app/core/models/productos';
import Swal from 'sweetalert2';
import { ProductosService } from 'src/app/core/services/productos.service';
import { Router } from '@angular/router';
import { ThemeService } from 'src/app/core/services/theme.service';

@Component({
  providers: [DatePipe],
  selector: 'app-lista-productos',
  host: { '[class.dark-mode]': 'darkMode' },
  templateUrl: './lista-productos.component.html',
  styleUrls: ['./lista-productos.component.css']
})
export class ListaProductosComponent implements OnInit {

  readonly pageSize = 20;
  products: productosModel['body'] = [];
  currentPage = 1;
  searchTerm = '';
  private destroy$ = new Subject<void>();
  title = 'app';
  Layouts = Layouts;
  layout: Layouts = Layouts.simple;
  showLoading = true;
  darkMode: boolean;

  //Establecemos los elementos "formulario" y "title" a los que les
    //designaremos sus respectivos tipos
  elementForm: {
    form: string,
    title: string,
    special: boolean
  } = {
    //inicializamos los elementos en vacio
    form: '',
    title: '',
    special: true //true permite visualiza el modal
  }

  isData = false;
  isLoading = true;
  mapFiltersToRequest: any = {};
  

  constructor(
    public srvProductos: ProductosService,
    public srvModal : ModalService,
    private router: Router,
    private theme: ThemeService

  ) {
    this.darkMode = this.theme.isDarkMode;
  }

  toggleTheme(): void {
    this.darkMode = this.theme.toggle();
  }

  goToBilling(): void {
    this.router.navigate(['/facturar']);
  }

  ngOnInit(): void {
    this.getProductos();
  }

  get productsOnPage(): productosModel['body'] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.products.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.products.length / this.pageSize));
  }

  get firstVisibleProduct(): number {
    return this.products.length ? (this.currentPage - 1) * this.pageSize + 1 : 0;
  }

  get lastVisibleProduct(): number {
    return Math.min(this.currentPage * this.pageSize, this.products.length);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  //Funcion para obtener los productos
  getProductos() {
    this.mapFiltersToRequest = { route: 2 };
    this.isLoading = true;
    this.srvProductos.getProductos(this.mapFiltersToRequest)
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: (data: productosModel) => {
        this.products = data.body ?? [];
        this.srvProductos.datosProductos = this.products;
        this.isData = this.products.length > 0;
        this.isLoading = false;
        this.currentPage = 1;
        this.searchTerm = '';
      },
      error: (err) => {
        console.log("Error al obtener los productos", err);
        this.isData = false;
        this.isLoading = false;
      }
    });
  }


  ModifyBienById(idBien: number, _tittle:string, _form:string){
    // console.log("Funcion para editar el bien por ID")
    this.elementForm.form = _form;
    this.elementForm.title = _tittle;
    this.srvModal.setForm(this.elementForm);
    this.srvModal.setSelectID_Bien(idBien);
    this.srvModal.openModal();
  };

  addProduct(_title: string, _form: string){
    this.elementForm.form= _form;
    this.elementForm.title = _title;
    this.srvModal.setForm(this.elementForm);
    this.srvModal.openModal();
  }

  updateProduct(id_producto: number, _title: string, _form: string){
    this.elementForm.form= _form;
    this.elementForm.title = _title;
    this.srvModal.setForm(this.elementForm);
    this.srvModal.setSelectID_Producto(id_producto);
    console.log('updateProductos en app.component.ts');

    console.log('Ingreso al modal editar');
    this.srvModal.openModal();

    //alert('Está seguro de actualizar el producto?'+id_producto);
  }

  deleteProduct(id_producto: number){
    console.log('deleteProductos en app.component.ts');
  
    Swal.fire({
      title: '¿Está seguro de eliminar el producto?',
      showDenyButton: true,
      text: 'Al deshabilitar el producto, no podrá facturarse',
      confirmButtonText: 'Sí, modificar',
      denyButtonText: 'No, cancelar',
    }).then((result) =>{
      if(result.isConfirmed){
        Swal.fire({
          title: 'Eliminando Producto...',
          didOpen: () => {
            Swal.showLoading();
          }
        });
        this.srvProductos
        .deleteProducto(id_producto)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res) => {
            if(res.status){
              Swal.fire({
                title: 'Producto eliminado correctamente',
                icon: 'success',
                showConfirmButton: false,
                timer: 3000,
              });
            } else {
              Swal.fire({
                title: 'Error al eliminar el producto',
                icon: 'error',
                showConfirmButton: false,
                timer: 3000,
              });
            }
            this.getProductos();
            setTimeout(() => {
              Swal.close();
            }, 1500);
          },
          error: (error) => {
            console.log('Error', error);
          },
          complete: () => {},
        })
        
      }
    });
  }

  getFindProducts(): void {
    const term = this.searchTerm.trim();
    if (!term) {
      this.getProductos();
      return;
    }

    Swal.fire({
      title: 'Buscando',
      didOpen: () => {
        Swal.showLoading()
      }
    });
    this.srvProductos
    .getFindProductos(term)
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: (data: productosModel) => {
        this.products = data.body ?? [];
        this.srvProductos.datosProductos = this.products;
        this.isData = this.products.length > 0;
        this.currentPage = 1;
      },
      error: (err) => {
        console.log("Error al obtener los productos", err);
      },
      complete: () => {
        Swal.close();
      }
    })



  }

    ngOnDestroy(): void { //Sino se destruye re realiza varias peticiones
      this.destroy$.next();
      this.destroy$.complete();
    }

}
