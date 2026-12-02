
import { useEffect, useState } from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

import { CartContext } from './CartContext.jsx';
import { useAuth } from '../../context/useAuth.js';
import { db } from '../../firebase/config.js';

const CLAVE_CARRITO = 'bruma-carrito';

function obtenerCarritoLocal() {
    try {
        const guardado = localStorage.getItem(CLAVE_CARRITO);
        const datos = guardado ? JSON.parse(guardado) : [];

        return Array.isArray(datos) ? datos : [];
    } catch {
        return [];
    }
}

function combinarCarritos(carritoCuenta, carritoInvitado) {
    const combinado = [...carritoCuenta];

    carritoInvitado.forEach((productoInvitado) => {
        const existente = combinado.find(
            (item) => String(item.id) === String(productoInvitado.id)
        );

        if (existente) {
            const cantidad = existente.quantity + productoInvitado.quantity;

            existente.quantity = existente.stock != null
                ? Math.min(cantidad, existente.stock)
                : cantidad;
        } else {
            combinado.push(productoInvitado);
        }
    });

    return combinado;
}

function buscarCamposUndefined(objeto, ruta = 'carrito') {
    const encontrados = [];

    if (!objeto || typeof objeto !== 'object') {
        return encontrados;
    }

    Object.entries(objeto).forEach(([clave, valor]) => {
        const rutaActual = `${ruta}.${clave}`;

        if (valor === undefined) {
            encontrados.push(rutaActual);
        } else if (valor !== null && typeof valor === 'object') {
            encontrados.push(
                ...buscarCamposUndefined(valor, rutaActual)
            );
        }
    });

    return encontrados;
}

export function CartProvider({ children }) {
    const { usuario, cargando } = useAuth();

    const claveActual = usuario?.uid ?? 'invitado';

    const [datosCarrito, setDatosCarrito] = useState({
        clave: null,
        items: [],
        listo: false
    });

    // Recuperar el carrito del usuario o del visitante
    useEffect(() => {
        if (cargando) return;

        let vigente = true;

        const cargarCarrito = async () => {
            try {
                if (usuario) {
                    const carritoInvitado = obtenerCarritoLocal();

                    const referencia = doc(db, 'usuarios', usuario.uid);
                    const documento = await getDoc(referencia);

                    if (!vigente) return;

                    const datos = documento.exists()
                        ? documento.data()
                        : {};

                    const carritoCuenta = Array.isArray(datos.carrito)
                        ? datos.carrito
                        : [];

                    const carritoCombinado = combinarCarritos(
                        carritoCuenta,
                        carritoInvitado
                    );

                    setDatosCarrito({
                        clave: usuario.uid,
                        items: carritoCombinado,
                        listo: true
                    });

                    localStorage.removeItem(CLAVE_CARRITO);

                } else {
                    const carritoLocal = obtenerCarritoLocal();

                    await Promise.resolve();

                    if (!vigente) return;

                    setDatosCarrito({
                        clave: 'invitado',
                        items: carritoLocal,
                        listo: true
                    });
                }
            } catch (error) {
                console.error('Error al recuperar el carrito:', error);
            }
        };

        cargarCarrito();

        return () => {
            vigente = false;
        };
    }, [usuario, cargando]);

    const cart = datosCarrito.clave === claveActual && datosCarrito.listo
        ? datosCarrito.items
        : [];

    // Guardar carrito local o en Firestore
    useEffect(() => {
        if (
            cargando ||
            !datosCarrito.listo ||
            datosCarrito.clave !== claveActual
        ) {
            return;
        }

        const guardarCarrito = async () => {
            try {
                if (usuario) {
                    const referencia = doc(db, 'usuarios', usuario.uid);

                    const camposUndefined = buscarCamposUndefined(
                        datosCarrito.items
                    );

                    console.log('Carrito antes de guardar:', datosCarrito.items);
                    console.log('Campos undefined:', camposUndefined);

                    await updateDoc(referencia, {
                        carrito: datosCarrito.items
                    });
                }
                if (usuario) {
                    const referencia = doc(db, 'usuarios', usuario.uid);

                    await updateDoc(referencia, {
                        carrito: datosCarrito.items
                    });
                } else {
                    localStorage.setItem(
                        CLAVE_CARRITO,
                        JSON.stringify(datosCarrito.items)
                    );
                }
            } catch (error) {
                console.error('Error al guardar el carrito:', error);
            }
        };

        guardarCarrito();

    }, [datosCarrito, usuario, cargando, claveActual]);

    // Actualizar el carrito
    const actualizarCarrito = (actualizar) => {
        setDatosCarrito((actual) => {
            if (
                actual.clave !== claveActual ||
                !actual.listo
            ) {
                return actual;
            }

            return {
                ...actual,
                items: actualizar(actual.items)
            };
        });
    };

    const addToCart = (product, quantity = 1) => {
        actualizarCarrito((prevCart) => {
            const itemInCart = prevCart.find(
                (item) => String(item.id) === String(product.id)
            );

            if (itemInCart) {
                return prevCart.map((item) =>
                    String(item.id) === String(product.id)
                        ? {
                            ...item,
                            quantity: item.quantity + quantity
                        }
                        : item
                );
            }

            return [
                ...prevCart,
                { ...product, quantity }
            ];
        });
    };

    const removeItem = (productId) => {
        actualizarCarrito((prevCart) =>
            prevCart.filter(
                (item) => String(item.id) !== String(productId)
            )
        );
    };

    const isInCart = (productId) =>
        cart.some((item) => String(item.id) === String(productId));

    const getCantidadActual = (productId) => {
        const item = cart.find(
            (item) => String(item.id) === String(productId)
        );

        return item ? item.quantity : 0;
    };

    const clearCart = () => actualizarCarrito(() => []);

    const getCartQuantity = () =>
        cart.reduce((acc, item) => acc + item.quantity, 0);

    const getCartTotal = () =>
        cart.reduce(
            (acc, item) => acc + item.precio * item.quantity,
            0
        );

    const updateQuantity = (productId, quantity) => {
        if (quantity < 1) return;

        actualizarCarrito((prevCart) =>
            prevCart.map((item) =>
                String(item.id) === String(productId)
                    ? {
                        ...item,
                        quantity: item.stock != null
                            ? Math.min(quantity, item.stock)
                            : quantity
                    }
                    : item
            )
        );
    };

    return (
        <CartContext.Provider
            value={{
                cart,
                removeItem,
                isInCart,
                getCantidadActual,
                addToCart,
                clearCart,
                getCartQuantity,
                getCartTotal,
                updateQuantity
            }}
        >
            {children}
        </CartContext.Provider>
    );
}
