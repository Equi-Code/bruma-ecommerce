import './index.css';
import Layout from './components/Layout.jsx';
// import ItemListContainer from './components/Productos/ItemListContainer.jsx';
import Contacto from './components/Contacto.jsx';
// import { FormularioContainer } from './components/Formulario/FormularioContainer.jsx';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx'
import Nosotros from './pages/About.jsx';
import ProductoDetalle from './components/Productos/ProductoDetalle.jsx';
import Cart from './components/Cart/Cart.jsx'
import Favoritos from './pages/Favoritos.jsx';
import CatalogoFiltrable from './components/Productos/Filtros.jsx';
import GuiaMolienda from './components/Membresia/Guiamolienda.jsx';
import MembresiaClub from './components/Membresia/MembresiaClub.jsx';
import Entrada from "./pages/Entrada.jsx"
import Gestion from './pages/Gestion';
import Login from './pages/Login.jsx';
import Checkout from './pages/Checkout.jsx';


import RutaProtegida from './components/Auth/RutaProtegida.jsx';
import MiCuenta from './pages/MiCuenta.jsx';
import Registro from './pages/Registro.jsx';




export default function App() {
  return (



      <Routes>

        <Route path="/" element={<Entrada />} />

        <Route element={<Layout />}>

          <Route path="/inicio" element={<Home />} />

          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />

          <Route
            path="/mi-cuenta"
            element={
              <RutaProtegida>
                <MiCuenta />
              </RutaProtegida>
            }
          />

          <Route
            path="/gestion"
            element={
              <RutaProtegida rolRequerido="admin">
                <Gestion />
              </RutaProtegida>
            }
          />

          <Route
            path="/checkout"
            element={
              <RutaProtegida rolRequerido="cliente">
                <Checkout />
              </RutaProtegida>
            }
          />



          <Route
            path="/productos"
            element={
              <>
                <section className="productos">
                  <CatalogoFiltrable sincronizarUrl />
                </section>

                <GuiaMolienda />
                <MembresiaClub />

              </>
            }
          />

          <Route
            path="/nosotros"
            element={<Nosotros />}
          />

          <Route
            path="/contacto"
            element={<Contacto />}
          />

          <Route path="/favoritos" element={<Favoritos />} />



          <Route path="/producto/:id" element={<ProductoDetalle />}></Route>

          <Route path="/carrito" element={<Cart />} />

        </Route>





      </Routes>

  );
}
