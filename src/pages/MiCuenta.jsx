
import { useEffect, useState } from 'react';
import { signOut } from 'firebase/auth';
import { Link, useNavigate } from 'react-router-dom';
import {
    UserRound,
    Mail,
    ShieldCheck,
    LogOut,
    ShoppingBag,
    ArrowRight,
    Coffee,
    CalendarDays,
    Package
} from 'lucide-react';

import {
    collection,
    getDocs,
    query,
    where
} from 'firebase/firestore';

import { auth, db } from '../firebase/config.js';
import { useAuth } from '../context/useAuth.js';
import styles from '../css/Cuenta.module.css';

const formatearPrecio = (valor) =>
    new Intl.NumberFormat('es-AR', {
        style: 'currency',
        currency: 'ARS',
        maximumFractionDigits: 0,
    }).format(Number(valor) || 0);

const formatearFecha = (fecha) => {
    if (!fecha?.toDate) return 'Fecha no disponible';

    return fecha.toDate().toLocaleDateString('es-AR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });
};

export default function MiCuenta() {
    const { usuario, perfil } = useAuth();
    const navigate = useNavigate();

    const [pedidos, setPedidos] = useState([]);
    const [cargandoPedidos, setCargandoPedidos] = useState(true);
    const [errorPedidos, setErrorPedidos] = useState('');
    const [pedidoAbierto, setPedidoAbierto] = useState(null);

    useEffect(() => {
        const obtenerPedidos = async () => {
            if (!usuario?.uid) {
                setPedidos([]);
                setCargandoPedidos(false);
                return;
            }

            try {
                setCargandoPedidos(true);
                setErrorPedidos('');

                const consulta = query(
                    collection(db, 'pedidos'),
                    where('usuarioId', '==', usuario.uid)
                );

                const resultado = await getDocs(consulta);

                const pedidosUsuario = resultado.docs.map((documento) => ({
                    id: documento.id,
                    ...documento.data(),
                }));

                pedidosUsuario.sort((a, b) => {
                    const fechaA = a.fechaCreacion?.toMillis?.() || 0;
                    const fechaB = b.fechaCreacion?.toMillis?.() || 0;

                    return fechaB - fechaA;
                });

                setPedidos(pedidosUsuario);
            } catch (error) {
                console.error('Error al obtener los pedidos:', error);
                setErrorPedidos(
                    'No pudimos cargar tus compras. Intentá nuevamente.'
                );
            } finally {
                setCargandoPedidos(false);
            }
        };

        obtenerPedidos();
    }, [usuario?.uid]);

    const cerrarSesion = async () => {
        try {
            await signOut(auth);
            navigate('/login', { replace: true });
        } catch (error) {
            console.error('Error al cerrar sesión:', error);
        }
    };

    return (
        <main className={styles.cuentaPagina}>
            <div className={styles.cuentaContenedor}>

                <header className={styles.cuentaCabecera}>
                    <div>
                        <span className={styles.cuentaEtiqueta}>
                            ESPACIO PERSONAL · BRUMA
                        </span>

                        <h1 className={styles.cuentaTitulo}>
                            Mi cuenta
                        </h1>

                        <p className={styles.cuentaDescripcion}>
                            Hola, {perfil?.nombre || 'Cliente'}.
                            <br />
                            Nos alegra tenerte nuevamente por aquí.
                        </p>
                    </div>

                    <div className={styles.cuentaIcono}>
                        <Coffee size={30} strokeWidth={1.3} />
                    </div>
                </header>

                <div className={styles.cuentaGrid}>

                    {/* Mis datos */}
                    <section className={styles.datosTarjeta}>
                        <div className={styles.tarjetaCabecera}>
                            <div className={styles.tarjetaIcono}>
                                <UserRound size={21} />
                            </div>

                            <div>
                                <span className={styles.tarjetaEtiqueta}>
                                    INFORMACIÓN PERSONAL
                                </span>
                                <h2 className={styles.datosTitulo}>
                                    Mis datos
                                </h2>
                            </div>
                        </div>

                        <div className={styles.datosLista}>
                            <div className={styles.dato}>
                                <span className={styles.datoLabel}>
                                    Nombre completo
                                </span>
                                <span className={styles.datoValor}>
                                    {perfil?.nombre || 'No disponible'}
                                </span>
                            </div>

                            <div className={styles.dato}>
                                <span className={styles.datoLabel}>
                                    Correo electrónico
                                </span>

                                <span className={styles.datoValor}>
                                    <Mail size={15} />
                                    {usuario?.email || 'No disponible'}
                                </span>
                            </div>

                            <div className={styles.dato}>
                                <span className={styles.datoLabel}>
                                    Tipo de cuenta
                                </span>

                                <span className={styles.datoValor}>
                                    <ShieldCheck size={15} />
                                    Cliente BRUMA
                                </span>
                            </div>
                        </div>

                        <div className={styles.cuentaEstado}>
                            <span className={styles.estadoIndicador} />
                            Cuenta activa
                        </div>
                    </section>

                    {/* Mis compras */}
                    <section className={styles.comprasTarjeta}>
                        <div className={styles.tarjetaIcono}>
                            <ShoppingBag size={21} />
                        </div>

                        <span className={styles.tarjetaEtiqueta}>
                            TU EXPERIENCIA BRUMA
                        </span>

                        <h2>Mis compras</h2>

                        <p>
                            Consultá tus pedidos, productos e importes.
                        </p>

                        {cargandoPedidos && (
                            <div className={styles.comprasVacio}>
                                Cargando tus compras...
                            </div>
                        )}

                        {!cargandoPedidos && errorPedidos && (
                            <div className={styles.pedidoError}>
                                {errorPedidos}
                            </div>
                        )}

                        {!cargandoPedidos &&
                            !errorPedidos &&
                            pedidos.length === 0 && (
                                <div className={styles.comprasVacio}>
                                    <ShoppingBag
                                        size={25}
                                        strokeWidth={1.3}
                                    />
                                    <span>
                                        Todavía no realizaste compras.
                                        Cuando hagas tu primer pedido,
                                        aparecerá en esta sección.
                                    </span>
                                    <Link to="/productos">
                                        Explorar cafés
                                    </Link>
                                </div>
                            )}

                        
{!cargandoPedidos &&
    !errorPedidos &&
    pedidos.length > 0 && (
        <div className={styles.pedidosLista}>
            {pedidos.map((pedido) => {
                const estaAbierto = pedidoAbierto === pedido.id;

                return (
                    <article
                        className={styles.pedidoTarjeta}
                        key={pedido.id}
                    >
                        {/* Fila resumida */}
                        <div className={styles.pedidoFila}>
                            <div className={styles.pedidoInfo}>
                                <span className={styles.pedidoEtiqueta}>
                                    PEDIDO
                                </span>

                                <strong className={styles.pedidoNumero}>
                                    #{pedido.id}
                                </strong>

                                <span className={styles.pedidoFecha}>
                                    <CalendarDays size={13} />
                                    {formatearFecha(pedido.fechaCreacion)}
                                </span>
                            </div>

                            <div className={styles.pedidoResumenFila}>
                                <span className={styles.pedidoEstado}>
                                    {pedido.estado || 'Pendiente'}
                                </span>

                                <strong className={styles.pedidoImporte}>
                                    {formatearPrecio(pedido.total)}
                                </strong>

                                <button
                                    type="button"
                                    className={styles.pedidoBotonDetalle}
                                    onClick={() =>
                                        setPedidoAbierto(
                                            estaAbierto ? null : pedido.id
                                        )
                                    }
                                    aria-expanded={estaAbierto}
                                >
                                    {estaAbierto ? 'Ver menos' : 'Ver detalle'}

                                    <ArrowRight
                                        size={14}
                                        className={
                                            estaAbierto
                                                ? styles.flechaAbierta
                                                : ''
                                        }
                                    />
                                </button>
                            </div>
                        </div>

                        {/* Detalle desplegable */}
                        {estaAbierto && (
                            <div className={styles.pedidoDetalle}>
                                <div className={styles.pedidoDetalleTitulo}>
                                    <Package size={17} />
                                    Productos del pedido
                                </div>

                                <div className={styles.pedidoProductos}>
                                    {pedido.productos?.map((producto, index) => (
                                        <div
                                            className={styles.pedidoProducto}
                                            key={`${pedido.id}-${index}`}
                                        >
                                            <span>
                                                {producto.nombre} × {producto.cantidad}
                                            </span>

                                            <strong>
                                                {formatearPrecio(producto.subtotal)}
                                            </strong>
                                        </div>
                                    ))}
                                </div>

                                {pedido.cupon && (
                                    <div className={styles.pedidoCupon}>
                                        Cupón aplicado: <strong>{pedido.cupon}</strong>
                                    </div>
                                )}

                                <div className={styles.pedidoResumen}>
                                    <span>Subtotal</span>
                                    <span>{formatearPrecio(pedido.subtotal)}</span>
                                </div>

                                {Number(pedido.descuento) > 0 && (
                                    <div className={styles.pedidoResumen}>
                                        <span>Descuento</span>
                                        <span>
                                            -{formatearPrecio(pedido.descuento)}
                                        </span>
                                    </div>
                                )}

                                <div className={styles.pedidoTotal}>
                                    <span>Total</span>
                                    <strong>
                                        {formatearPrecio(pedido.total)}
                                    </strong>
                                </div>

                                <div className={styles.pedidoPago}>
                                    Medio de pago: {
                                        pedido.metodoPago === 'transferencia'
                                            ? 'Transferencia bancaria'
                                            : 'Tarjeta'
                                    }
                                </div>
                            </div>
                        )}
                    </article>
                );
            })}
        </div>
    )}

                    </section>
                </div>

                <footer className={styles.cuentaAcciones}>
                    <Link
                        to="/inicio"
                        className={styles.volverTienda}
                    >
                        <ArrowRight size={15} />
                        Volver a la tienda
                    </Link>

                    <button
                        className={styles.cuentaBoton}
                        type="button"
                        onClick={cerrarSesion}
                    >
                        <LogOut size={16} />
                        Cerrar sesión
                    </button>
                </footer>

            </div>
        </main>
    );
}
