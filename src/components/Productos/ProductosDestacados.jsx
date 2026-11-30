
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, where } from 'firebase/firestore';

import { db } from '../../firebase/config.js';
import ItemList from './ItemList';
import Styles from '../../css/ProductosDestacados.module.css';

export default function ProductosDestacados({limite = 3 }) {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [intento, setIntento] = useState(0);

    useEffect(() => {
        let activo = true;

        async function cargarProductosOferta() {
            try {
                const referenciaProductos = collection(db, 'productos');

                const consulta = query(
                    referenciaProductos,
                    where('oferta', '==', true)
                );

                const resultado = await getDocs(consulta);

                const datos = resultado.docs.map((documento) => ({
                    ...documento.data(),
                    firestoreId: documento.id,
                }));

                if (activo) {
                    setProductos(datos.slice(0, limite));
                    setError(null);
                }
            } catch (err) {
                console.error('Error al cargar productos en oferta:', err);

                if (activo) {
                    setError(
                        'No pudimos cargar los productos en oferta. Intentá nuevamente.'
                    );
                }
            } finally {
                if (activo) {
                    setCargando(false);
                }
            }
        }

        cargarProductosOferta();

        return () => {
            activo = false;
        };
    }, [intento, limite]);

    const reintentarCarga = () => {
        setCargando(true);
        setError(null);
        setIntento((anterior) => anterior + 1);
    };

    if (cargando) {
        return (
            <p className={Styles.estadoCarga} role="status">
                Cargando productos en oferta...
            </p>
        );
    }

    if (error) {
        return (
            <div className={Styles.estadoError} role="alert">
                <p>{error}</p>
                <button
                    type="button"
                    className="hero-button"
                    onClick={reintentarCarga}
                >
                    Reintentar
                </button>
            </div>
        );
    }

    return (
        <div className={Styles.destacadosContenedor}>
            {productos.length > 0 ? (
                <ItemList productos={productos} />
            ) : (
                <div className={Styles.estadoVacio}>
                    <p>En este momento no tenemos cafés en oferta.</p>
                    <p>Pronto vas a encontrar nuevas promociones.</p>
                </div>
            )}

            <div className={Styles.accionCatalogo}>
                <Link to="/productos" className="hero-button">
                    Ver todos los cafés
                </Link>
            </div>
        </div>
    );
}
