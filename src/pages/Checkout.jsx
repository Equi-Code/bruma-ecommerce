
import { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';

import { db } from '../firebase/config.js';
import { useAuth } from '../context/useAuth.js';
import { useCart } from '../components/Cart/UseCart.jsx';

import styles from '../css/Checkout.module.css';

const formatearPrecio = (valor) =>
    new Intl.NumberFormat('es-AR', {
        style: 'currency',
        currency: 'ARS',
        maximumFractionDigits: 0,
    }).format(valor);

export default function Checkout() {
    const location = useLocation();
    const { usuario, perfil } = useAuth();
    const { cart, getCartTotal, clearCart } = useCart();

    const [metodoPago, setMetodoPago] = useState('transferencia');
    const [procesando, setProcesando] = useState(false);
    const [error, setError] = useState('');
    const [pedidoCreado, setPedidoCreado] = useState(null);

    // Recuperamos el resumen enviado desde el carrito.
    const resumen = location.state || {};

    const productos = resumen.items || cart;
    const subtotal = resumen.subtotal ?? getCartTotal();
    const descuento = resumen.descuento ?? 0;
    const total = resumen.total ?? subtotal - descuento;
    const cupon = resumen.cupon || null;

    const confirmarPedido = async () => {
        if (!usuario || productos.length === 0) {
            setError('No hay productos disponibles para confirmar la compra.');
            return;
        }

        setProcesando(true);
        setError('');

        try {
            const pedido = {
                usuarioId: usuario.uid,
                cliente: {
                    nombre: perfil?.nombre || usuario.displayName || '',
                    email: usuario.email || '',
                },
                productos: productos.map((item) => ({
                    productoId: item.id,
                    nombre: item.nombre,
                    precio: Number(item.precio),
                    cantidad: Number(item.quantity),
                    subtotal: Number(item.precio) * Number(item.quantity),
                })),
                subtotal: Number(subtotal),
                descuento: Number(descuento),
                cupon: cupon?.codigo || null,
                total: Number(total),
                metodoPago,
                estado: 'pendiente',
                fechaCreacion: serverTimestamp(),
            };

            const referencia = await addDoc(
                collection(db, 'pedidos'),
                pedido
            );

            clearCart();
            setPedidoCreado(referencia.id);
        } catch (err) {
            console.error('Error al registrar el pedido:', err);
            setError('No pudimos registrar tu pedido. Intentá nuevamente.');
        } finally {
            setProcesando(false);
        }
    };

    if (pedidoCreado) {
        return (
            <main className={styles.checkout}>
                <section className={styles.confirmacion}>
                    <span className={styles.iconoConfirmacion}>✓</span>
                    <h1>¡Gracias por tu compra!</h1>
                    <p>
                        Tu pedido fue registrado correctamente en BRUMA.
                    </p>
                    <p className={styles.numeroPedido}>
                        Número de pedido: <strong>{pedidoCreado}</strong>
                    </p>
                    <p>
                        Medio de pago: {metodoPago === 'transferencia'
                            ? 'Transferencia bancaria'
                            : 'Tarjeta de crédito / débito'}
                    </p>
                    <Link to="/mi-cuenta" className={styles.boton}>
                        Ir a mi cuenta
                    </Link>
                </section>
            </main>
        );
    }

    if (productos.length === 0) {
        return (
            <main className={styles.checkout}>
                <section className={styles.vacio}>
                    <h1>Tu carrito está vacío</h1>
                    <p>Agregá productos para comenzar tu compra.</p>
                    <Link to="/productos" className={styles.boton}>
                        Ver productos
                    </Link>
                </section>
            </main>
        );
    }

    return (
        <main className={styles.checkout}>
            <header className={styles.encabezado}>
                <span>BRUMA / FINALIZAR COMPRA</span>
                <h1>Confirmá tu pedido</h1>
                <p>Un último paso para disfrutar de tu café.</p>
            </header>

            <div className={styles.contenido}>
                <section className={styles.detalle}>
                    <h2>Resumen de productos</h2>

                    {productos.map((item) => (
                        <article
                            className={styles.producto}
                            key={item.id}
                        >
                            <div>
                                <h3>{item.nombre}</h3>
                                <p>Cantidad: {item.quantity}</p>
                            </div>
                            <strong>
                                {formatearPrecio(
                                    Number(item.precio) * Number(item.quantity)
                                )}
                            </strong>
                        </article>
                    ))}

                    <div className={styles.totales}>
                        <p>
                            <span>Subtotal</span>
                            <strong>{formatearPrecio(subtotal)}</strong>
                        </p>

                        {descuento > 0 && (
                            <p>
                                <span>Descuento</span>
                                <strong>
                                    - {formatearPrecio(descuento)}
                                </strong>
                            </p>
                        )}

                        <p className={styles.total}>
                            <span>Total</span>
                            <strong>{formatearPrecio(total)}</strong>
                        </p>
                    </div>
                </section>

                <section className={styles.pago}>
                    <h2>Medio de pago</h2>
                    <p>Seleccioná cómo querés realizar el pago.</p>

                    <label className={styles.opcionPago}>
                        <input
                            type="radio"
                            name="metodoPago"
                            value="transferencia"
                            checked={metodoPago === 'transferencia'}
                            onChange={(e) => setMetodoPago(e.target.value)}
                        />
                        <span>
                            <strong>Transferencia bancaria</strong>
                            <small>Pago mediante transferencia.</small>
                        </span>
                    </label>

                    <label className={styles.opcionPago}>
                        <input
                            type="radio"
                            name="metodoPago"
                            value="tarjeta"
                            checked={metodoPago === 'tarjeta'}
                            onChange={(e) => setMetodoPago(e.target.value)}
                        />
                        <span>
                            <strong>Tarjeta de crédito / débito</strong>
                            <small>
                                Método seleccionado para este pedido.
                                No se procesará ningún pago real.
                            </small>
                        </span>
                    </label>

                    {error && (
                        <p className={styles.error} role="alert">
                            {error}
                        </p>
                    )}

                    <button
                        type="button"
                        className={styles.boton}
                        onClick={confirmarPedido}
                        disabled={procesando}
                    >
                        {procesando ? 'Registrando pedido...' : 'Confirmar pedido'}
                    </button>

                    <Link to="/carrito" className={styles.volver}>
                        Volver al carrito
                    </Link>
                </section>
            </div>
        </main>
    );
}
