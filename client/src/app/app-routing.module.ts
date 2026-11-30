import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LayoutModule } from './layout/layout.module';
import { HomeModule } from './pages/home/home.module';
import { FailedModule } from './pages/failed/failed.module';
import { DeniedModule } from './pages/denied/denied.module';
import { LogoutModule } from './pages/logout/logout.module';
import { CasErrModule } from './pages/cas-err/cas-err.module';
import { Layouts } from './layout/layout';
import config from 'config/config';
import { PermisoGuard } from './core/guards/permiso.guard';
import { HomeComponent } from './pages/home/home.component';
import { ListaProductosComponent } from './components/lista-productos/lista-productos.component';
import { FacturacionComponent } from './components/facturacion/facturacion.component';
import { HistorialFacturasComponent } from './components/historial-facturas/historial-facturas.component';
import { AdminModule } from './pages/admin/admin.module';

import { ProductosModule } from './pages/productos/productos.module';
import { WelcomeModule } from './pages/admin/welcome/welcome.module';import { WelcomeComponent } from './pages/admin/welcome/welcome.component';
import { DescripcionModule } from './pages/descripcion/descripcion.module';
import { DescripcionComponent } from './pages/descripcion/descripcion.component';
import { CarouselComponent } from './components/carousel/carousel.component';
const routes: Routes = [
  { path: '', redirectTo: '/facturar', pathMatch: 'full' },
  // { path: '', redirectTo: '/productos', pathMatch: 'full'},
  // { path: '', redirectTo: '/productos', pathMatch: 'full'},
  { path: 'lista-productos', component: ListaProductosComponent},
  { path: 'facturar', component: FacturacionComponent},
  { path: 'facturas', component: HistorialFacturasComponent},
  { path: 'carousel', component: CarouselComponent},
  {
    path: config.URL_BASE_PATH,
    data: {layout: Layouts.simple},
    children: [
      {path: '', loadChildren: () => ProductosModule},
      {path: '', loadChildren:() => HomeModule},
      {path: 'productos', loadChildren: () => ProductosModule},
      {path: 'descripcion/:product', loadChildren: ()=> DescripcionModule},
      {path: '404', loadChildren:() => FailedModule},
      {path: 'denegado', loadChildren:() => DeniedModule},
      {path: 'logout', loadChildren:() => LogoutModule},
      {path: 'casError', loadChildren:() => CasErrModule}
    ],
  },
  {
    path: config.URL_BASE_PATH,
    data: {layout: Layouts.full},
    //canActivate: [PermisoGuard, /*PermissionsGuard*/],
    children: [
      {path: '', loadChildren:() => AdminModule},
      {path: 'welcome', loadChildren: () => WelcomeModule},
      {path: 'productos', loadChildren: () => ProductosModule},
      
      // {path: 'ajustes', loadChildren:() => ConfiguracionModule},
      // {path: 'bienes', loadChildren:() => BienesModule}
    ],
  },

  { path: '**', redirectTo:'/404'}
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
