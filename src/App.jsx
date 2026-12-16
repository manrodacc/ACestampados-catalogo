import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Cargando } from './components/Cargando'
import { LayoutPublico } from './components/LayoutPublico'
import { RutaProtegida } from './components/RutaProtegida'
import { SesionProvider } from './context/SesionContext'
import { TemporadaProvider } from './context/TemporadaContext'

const Inicio = lazy(() => import('./pages/Inicio').then((modulo) => ({ default: modulo.Inicio })))
const Catalogo = lazy(() => import('./pages/Catalogo').then((modulo) => ({ default: modulo.Catalogo })))
const Categoria = lazy(() => import('./pages/Categoria').then((modulo) => ({ default: modulo.Categoria })))
const Diseno = lazy(() => import('./pages/Diseno').then((modulo) => ({ default: modulo.Diseno })))
const Videos = lazy(() => import('./pages/Videos').then((modulo) => ({ default: modulo.Videos })))
const MiDiseno = lazy(() => import('./pages/MiDiseno').then((modulo) => ({ default: modulo.MiDiseno })))
const PorMayor = lazy(() => import('./pages/PorMayor').then((modulo) => ({ default: modulo.PorMayor })))
const Contacto = lazy(() => import('./pages/Contacto').then((modulo) => ({ default: modulo.Contacto })))
const NoEncontrado = lazy(() => import('./pages/NoEncontrado').then((modulo) => ({ default: modulo.NoEncontrado })))

const AdminLayout = lazy(() => import('./admin/AdminLayout'))
const AdminLogin = lazy(() => import('./admin/Login'))
const AdminResumen = lazy(() => import('./admin/Resumen'))
const AdminCategorias = lazy(() => import('./admin/Categorias'))
const AdminDisenos = lazy(() => import('./admin/Disenos'))
const AdminVideos = lazy(() => import('./admin/Videos'))
const AdminModelos = lazy(() => import('./admin/Modelos'))
const AdminTemporadas = lazy(() => import('./admin/Temporadas'))
const AdminAjustes = lazy(() => import('./admin/Ajustes'))

/**
 * Enrutador principal de ACestampados con carga diferida para el panel admin.
 */
export default function App() {
  return <BrowserRouter><AppEnrutador /></BrowserRouter>
}

function AppEnrutador() {
  const location = useLocation()
  const fondo = location.state?.fondo
  return (
    <SesionProvider>
      <TemporadaProvider>
        <Suspense fallback={<Cargando mensaje="Cargando sección..." />}>
          <Routes location={fondo || location}>
            <Route element={<LayoutPublico />}>
              <Route path="/" element={<Inicio />} />
              <Route path="/catalogo" element={<Catalogo />} />
              <Route path="/catalogo/:slug" element={<Categoria />} />
              <Route path="/diseno/:codigo" element={<Diseno />} />
              <Route path="/videos" element={<Videos />} />
              <Route path="/mi-diseno" element={<MiDiseno />} />
              <Route path="/por-mayor" element={<PorMayor />} />
              <Route path="/contacto" element={<Contacto />} />
              <Route path="*" element={<NoEncontrado />} />
            </Route>

            <Route path="/admin/login" element={<AdminLogin />} />
            <Route element={<RutaProtegida />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminResumen />} />
                <Route path="categorias" element={<AdminCategorias />} />
                <Route path="disenos" element={<AdminDisenos />} />
                <Route path="videos" element={<AdminVideos />} />
                <Route path="modelos" element={<AdminModelos />} />
                <Route path="temporadas" element={<AdminTemporadas />} />
                <Route path="ajustes" element={<AdminAjustes />} />
              </Route>
            </Route>
          </Routes>
          {fondo && <Routes location={location}>
              <Route element={<LayoutPublico />}>
                <Route path="/diseno/:codigo" element={<Diseno />} />
              </Route>
            </Routes>}
        </Suspense>
      </TemporadaProvider>
    </SesionProvider>
  )
}
