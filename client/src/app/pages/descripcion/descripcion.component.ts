import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { ProductosService } from '../../core/services/productos.service';
import { productosModel, dataProductos } from '../../core/models/productos';
import { BehaviorSubject, Observable, Subject, takeUntil } from 'rxjs';
import Swal from 'sweetalert2';
import { HttpClient } from '@angular/common/http';
import { ProductosModule } from '../productos/productos.module';
import { DomSanitizer } from '@angular/platform-browser';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { map} from 'rxjs/operators';


interface ImageItem {
  url: string;
  title: string;
  description?: string;
}
@Component({
  selector: 'app-descripcion',
  templateUrl: './descripcion.component.html',
  styleUrls: ['./descripcion.component.css']
})
export class DescripcionComponent implements OnInit {




  images2$ = new BehaviorSubject<any[]>([]);
  imagenes$!: Observable<string[]>;
  private destroy$ = new Subject<any>();
  constructor(
    public srvProductos: ProductosService,
    public route: ActivatedRoute,
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    private sanitizer: DomSanitizer,
    private breakpointObserver: BreakpointObserver
  ) { 
    
    this.breakpointObserver.observe(['(max-width: 768px)']).subscribe(result => {
    //this.breakpointObserver.observe([Breakpoints.Handset]).subscribe(result => {
      console.log('Breakpoint detectado:', result.matches);
      this.isMobile = result.matches;
    });
  }

  ngAfterViewInit() {
    this.cdr.detectChanges();
  }

  nameProduct!: string | null;
  codigo_parametro!: string;
  nombre_parametro!: string;
  image!: string;
  name!: string;
  price!: number;
  description!: string;
  

  cod: string | null = null;
  codigoProducto: string | null = null;
  productosFiltrados: dataProductos[] = []; 
  dataProduct!: any;
  data: any;
  url_imagenes: string[] = [];
  url_images: string[] = [];
  isLoading!: boolean;
  isMobile = false;




  sanitizar(url: string) {
    return this.sanitizer.bypassSecurityTrustUrl(url);
  }
  ngOnInit(): void {
    // this.getUrlImage().subscribe(url => {
    //   this.image = url;
    // });
    //const productName = this.route.snapshot.paramMap.get('product');
    //console.log('name', productName)
    this.isLoading = true;

    this.route.paramMap.subscribe(params => {
      this.nameProduct = params.get('product');
      if (this.nameProduct)
        this.nombre_parametro = this.nameProduct;
    })

    this.route.queryParams.subscribe(params => {
      this.codigo_parametro = params['code'];
    });
    this.getProductoCodigo();
  }
  onImageError(event: any): void {
    event.target.src = 'assets/placeholder.png';
  }

  datosf!: any;

  imagenSeleccionada!: string;
  cantidadPorPagina: number = 3;
  indiceInicio: number = 0;
  maxVisibles: number = 3; 

  seleccionarImagen(imagen: string) {
    this.imagenSeleccionada = imagen;
  }
  
  moverArriba() {
    if (this.indiceInicio - this.cantidadPorPagina >= 0) {
      this.indiceInicio -= this.cantidadPorPagina;
    }
  }
  
  moverAbajo() {
    if (this.indiceInicio + this.cantidadPorPagina < this.url_images.length) {
      this.indiceInicio += this.cantidadPorPagina;
    }
  }

  obtenerImagenesVisibles(): string[] {
    const totalImagenes = this.url_images.length;
  
    if (totalImagenes <= this.cantidadPorPagina) {
      return this.url_images;
    }


    if (this.indiceInicio + this.cantidadPorPagina >= totalImagenes) {
      return this.url_images.slice(totalImagenes - this.cantidadPorPagina);
    }
  
    return this.url_images.slice(this.indiceInicio, this.indiceInicio + this.cantidadPorPagina);
  }

//  getUrlImage(): Observable<string> {
//   return this.srvProductos.getProductoCodigo(this.codigo_parametro).pipe(
//     takeUntil(this.destroy$),
//     map((data: any) => {
//       const imagen = data.body.json_producto_imagenes.imagenes[0];
//       this.imagenSeleccionada = imagen;
//       return imagen;
//     })
//   );
// }

  getProductoCodigo() {

    this.srvProductos.getProductoCodigo(this.codigo_parametro)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: any) => {
          //console.log('data =>', data);
          this.srvProductos = data.body;
          this.datosf = data.body;

          this.image = data.body.str_producto_image;
          this.name = data.body.str_producto_nombre;
          this.price = data.body.int_producto_precio;
          this.description = data.body.str_producto_descripcion;
          
          this.url_images = this.datosf.json_producto_imagenes.imagenes;
          this.imagenSeleccionada = this.url_images[0];
          //this.srvProductos.datosProductos = data.body;
          this.dataProduct = this.datosf;
        },
        error: (err) => {
          console.log('Error =>', err);
        },
        complete: () => {
          Swal.close();
        }

      });

  }

  ngOnDestroy(): void {
    this.destroy$.next(true);
    this.destroy$.unsubscribe();
  }


}



