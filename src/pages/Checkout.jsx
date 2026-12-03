
import { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
    collection,
    doc,
    runTransaction,
    serverTimestamp,
} from 'firebase/firestore';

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

const normalizarCodigo = (codigo) =>
    String(codigo || '').trim().toUpperCase();

export default function Checkout() {
    const location = useLocation();
    const { usuario, perfil } = useAuth();
    const { cart, getCartTotal, clearCart } = useCart();

    const [metodoPago, setMetodoPago] = useState('transferencia');
    const [procesando, setProcesando] = useState(false);
    const [error, setError] = useState('');
    const [pedidoCreado, setPedidoCreado] = useState(null);
    const [resumenConfirmado, setResumenConfirmado] = useState(null);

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

        if (!['transferencia', 'tarjeta'].includes(metodoPago)) {
            setError('Seleccioná un medio de pago válido.');
            return;
        }

        setProcesando(true);
        setError('');

        try {
            // Agrupamos productos repetidos para descontar correctamente el stock.
            const productosAgrupados = new Map();

            for (const item of productos) {
                const firestoreId = item.firestoreId;
                const cantidad = Number(item.quantity);

                if (!firestoreId || !Number.isInteger(cantidad) || cantidad <= 0) {
                    throw new Error('Hay un producto con información inválida en el carrito.');
                }

                const existente = productosAgrupados.get(firestoreId);

                if (existente) {
                    existente.cantidad += cantidad;
                } else {
                    productosAgrupados.set(firestoreId, {
                        firestoreId,
                        cantidad,
                    });
                }
            }

            const productosCompra = Array.from(productosAgrupados.values());

            // Creamos la referencia del pedido antes de iniciar la transacción.
            const pedidoRef = doc(collection(db, 'pedidos'));

            const codigoCupon = cupon
                ? normalizarCodigo(cupon.codigo)
                : null;

            if (cupon && (!codigoCupon || !cupon.cuponId)) {
                throw new Error('No pudimos identificar el cupón. Volvé al carrito y aplicalo nuevamente.');
            }

            const resultado = await runTransaction(db, async (transaction) => {
                // REFERENCIAS
                const referenciasProductos = productosCompra.map((item) => ({
                    ...item,
                    ref: doc(db, 'productos', item.firestoreId),
                }));

                const cuponRef = cupon
                    ? doc(db, 'cupones', cupon.cuponId)
                    : null;

                // El código normalizado es el ID permanente del registro de canje.
                const cuponUsadoRef = cupon
                    ? doc(db, 'usuarios', usuario.uid, 'cuponesUsados', codigoCupon)
                    : null;

                // LECTURAS: todas se realizan antes de cualquier escritura.
                const lecturasProductos = await Promise.all(
                    referenciasProductos.map(async (item) => ({
                        ...item,
                        snapshot: await transaction.get(item.ref),
                    }))
                );

                let cuponSnapshot = null;
                let cuponUsadoSnapshot = null;

                if (cupon) {
                    cuponSnapshot = await transaction.get(cuponRef);
                    cuponUsadoSnapshot = await transaction.get(cuponUsadoRef);
                }

                // VALIDACIÓN Y RECÁLCULO DE PRODUCTOS
                let subtotalActual = 0;

                const productosPedido = lecturasProductos.map((item) => {
                    if (!item.snapshot.exists()) {
                        throw new Error('Uno de los productos ya no está disponible.');
                    }

                    const datos = item.snapshot.data();
                    const precio = Number(datos.precio);
                    const stock = Number(datos.stock);

                    if (!Number.isFinite(precio) || precio < 0) {
                        throw new Error('Uno de los productos tiene un precio inválido.');
                    }

                    if (!Number.isFinite(stock) || stock < item.cantidad) {
                        throw new Error(
                            `Stock insuficiente para ${datos.nombre || 'uno de los productos'}.`
                        );
                    }

                    const subtotalProducto = precio * item.cantidad;
                    subtotalActual += subtotalProducto;

                    return {
                        ref: item.ref,
                        stockActual: stock,
                        cantidad: item.cantidad,
                        producto: {
                            productoId: datos.id,
                            nombre: datos.nombre,
                            precio,
                            cantidad: item.cantidad,
                            subtotal: subtotalProducto,
                        },
                    };
                });

                // VALIDACIÓN DEL CUPÓN
                let descuentoActual = 0;

                if (cupon) {
                    if (!cuponSnapshot.exists()) {
                        throw new Error('El cupón ya no existe. Volvé al carrito para actualizarlo.');
                    }

                    if (cuponUsadoSnapshot.exists()) {
                        throw new Error('Ya utilizaste este cupón anteriormente.');
                    }

                    const datosCupon = cuponSnapshot.data();
                    const valorCupon = Number(datosCupon.valor);

                    if (
                        datosCupon.activo !== true ||
                        normalizarCodigo(datosCupon.codigo) !== codigoCupon ||
                        !Number.isFinite(valorCupon) ||
                        valorCupon <= 0
                    ) {
                        throw new Error('El cupón no está disponible o no es válido.');
                    }

                    if (
                        datosCupon.tipoDescuento === 'porcentaje' &&
                        valorCupon <= 100
                    ) {
                        descuentoActual = subtotalActual * valorCupon / 100;
                    } else if (datosCupon.tipoDescuento === 'fijo') {
                        descuentoActual = valorCupon;
                    } else {
                        throw new Error('El tipo de descuento del cupón no es válido.');
                    }

                    descuentoActual = Math.min(descuentoActual, subtotalActual);
                }

                const totalActual = subtotalActual - descuentoActual;

                // ESCRITURAS: solo se ejecutan si todas las validaciones pasaron.

                // Descontamos el stock.
                for (const item of productosPedido) {
                    transaction.update(item.ref, {
                        stock: item.stockActual - item.cantidad,
                    });
                }

                // Registramos el uso del cupón.
                if (cupon) {
                    transaction.set(cuponUsadoRef, {
                        codigo: codigoCupon,
                        pedidoId: pedidoRef.id,
                        fechaUso: serverTimestamp(),
                    });
                }

                // Creamos el pedido con importes calculados desde Firestore.
                const pedido = {
                    usuarioId: usuario.uid,
                    cliente: {
                        nombre: perfil?.nombre || usuario.displayName || '',
                        email: usuario.email || '',
                    },
                    productos: productosPedido.map((item) => item.producto),
                    subtotal: subtotalActual,
                    descuento: descuentoActual,
                    cupon: codigoCupon,
                    total: totalActual,
                    metodoPago,
                    estado: 'pendiente',
                    fechaCreacion: serverTimestamp(),
                };

                transaction.set(pedidoRef, pedido);

                return {
                    subtotal: subtotalActual,
                    descuento: descuentoActual,
                    total: totalActual,
                };
            });

            // Solo vaciamos el carrito cuando la transacción terminó correctamente.
            clearCart();

            setResumenConfirmado(resultado);
            setPedidoCreado(pedidoRef.id);

        } catch (err) {
            console.error('Error al registrar el pedido:', err);

            setError(
                err.message || 'No pudimos registrar tu pedido. Intentá nuevamente.'
            );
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

                    {resumenConfirmado && (
                        <div className={styles.totales}>
                            <p>
                                <span>Subtotal</span>
                                <strong>
                                    {formatearPrecio(resumenConfirmado.subtotal)}
                                </strong>
                            </p>

                            {resumenConfirmado.descuento > 0 && (
                                <p>
                                    <span>Descuento</span>
                                    <strong>
                                        - {formatearPrecio(resumenConfirmado.descuento)}
                                    </strong>
                                </p>
                            )}

                            <p className={styles.total}>
                                <span>Total</span>
                                <strong>
                                    {formatearPrecio(resumenConfirmado.total)}
                                </strong>
                            </p>
                        </div>
                    )}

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

