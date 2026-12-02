import { useState, useEffect, useMemo } from 'react';
import { collection, getDocs } from 'firebase/firestore';

import { db } from '../../firebase/config.js';
import ItemList from './ItemList';
import { FILTROS_INICIALES, aplicarFiltros } from '../../utils/filtrosCatalogos';
import Filtros from './Filtros';

export default function ItemListContainer() {
    const [productos, setProductos] = useState([]);
    const [error, setError] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [intento, setIntento] = useState(0);

    const [filtros, setFiltros] = useState(FILTROS_INICIALES);

    useEffect(() => {
        let activo = true;

        async function cargarProductos() {
            try {
                setCargando(true);
                setError(null);

                const referenciaProductos = collection(db, 'productos');
                const resultado = await getDocs(referenciaProductos);

                console.log(
                    'Productos cargados desde Firestore:',
                    datos.map(p => ({
                        id: p.id,
                        nombre: p.nombre,
                        firestoreId: p.firestoreId
                    }))
                );

                const datos = resultado.docs.map((documento) => ({
                    ...documento.data(),
                    // Conservamos el ID numérico original para los componentes
                    // que lo utilicen y guardamos el ID de Firestore aparte.
                    firestoreId: documento.id,
                }));

                if (activo) {
                    setProductos(datos);
                }
            } catch (error) {
                console.error('Error al cargar productos desde Firestore:', error);

                if (activo) {
                    setError(
                        'No pudimos cargar los productos. Intentá nuevamente más tarde.'
                    );
                }
            } finally {
                if (activo) {
                    setCargando(false);
                }
            }
        }

        cargarProductos();

        return () => {
            activo = false;
        };
    }, [intento]);

    const reintentarCarga = () => {
        setCargando(true);
        setError(null);
        setIntento((anterior) => anterior + 1);
    };

    const productosFiltrados = useMemo(() => {
        return aplicarFiltros(productos, filtros);
    }, [productos, filtros]);

    if (cargando) {
        return (
            <p className="catalogo-cargando" role="status">
                Cargando nuestros cafés...
            </p>
        );
    }

    if (error) {
        return (
            <div className="catalogo-error" role="alert">
                <p>{error}</p>

                <button
                    type="button"
                    onClick={reintentarCarga}
                >
                    Reintentar
                </button>
            </div>



        );

    }

    return (
        <section>
            <div>
                <p>BRUMA · CAFÉ DE ESPECIALIDAD</p>

                <h1>Nuestros cafés</h1>

                <p>
                    Explorá cafés de distintos orígenes y encontrá tu próximo
                    favorito.
                </p>
            </div>

            <Filtros
                productos={productos}
                filtros={filtros}
                setFiltros={setFiltros}
            />

            <div>
                <p>
                    {productosFiltrados.length === 1
                        ? '1 café encontrado'
                        : `${productosFiltrados.length} cafés encontrados`}
                </p>
            </div>

            {productosFiltrados.length > 0 ? (
                <ItemList productos={productosFiltrados} />
            ) : (
                <div className="catalogo-vacio">
                    <h2>No encontramos cafés</h2>
                    <p>
                        Probá cambiar los filtros o usar otros términos de
                        búsqueda.
                    </p>
                </div>
            )}
        </section>


    );


}
