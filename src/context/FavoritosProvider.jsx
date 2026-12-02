
import { useEffect, useState } from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

import { FavoritosContext } from './FavoritosContext';
import { useAuth } from './useAuth.js';
import { db } from '../firebase/config.js';

const CLAVE_FAVORITOS = 'bruma-favoritos';

function obtenerFavoritosLocales() {
    try {
        const guardados = localStorage.getItem(CLAVE_FAVORITOS);
        const datos = guardados ? JSON.parse(guardados) : [];

        return Array.isArray(datos)
            ? datos.map(String)
            : [];
    } catch {
        return [];
    }
}

function combinarFavoritos(favoritosCuenta, favoritosInvitado) {
    return [
        ...new Set([
            ...favoritosCuenta.map(String),
            ...favoritosInvitado.map(String)
        ])
    ];
}

export function FavoritosProvider({ children }) {
    const { usuario, cargando } = useAuth();

    const claveActual = usuario?.uid ?? 'invitado';

    const [datosFavoritos, setDatosFavoritos] = useState({
        clave: null,
        items: [],
        listo: false
    });

    // Recuperar favoritos del usuario o del visitante
    useEffect(() => {
        if (cargando) return;

        let vigente = true;

        const cargarFavoritos = async () => {
            try {
                if (usuario) {
                    const favoritosInvitado = obtenerFavoritosLocales();

                    const referencia = doc(db, 'usuarios', usuario.uid);
                    const documento = await getDoc(referencia);

                    if (!vigente) return;

                    const datos = documento.exists()
                        ? documento.data()
                        : {};

                    const favoritosCuenta = Array.isArray(datos.favoritos)
                        ? datos.favoritos
                        : [];

                    const favoritosCombinados = combinarFavoritos(
                        favoritosCuenta,
                        favoritosInvitado
                    );

                    setDatosFavoritos({
                        clave: usuario.uid,
                        items: favoritosCombinados,
                        listo: true
                    });

                } else {
                    const favoritosLocales = obtenerFavoritosLocales();

                    await Promise.resolve();

                    if (!vigente) return;

                    setDatosFavoritos({
                        clave: 'invitado',
                        items: favoritosLocales,
                        listo: true
                    });
                }
            } catch (error) {
                console.error('Error al recuperar favoritos:', error);
            }
        };

        cargarFavoritos();

        return () => {
            vigente = false;
        };
    }, [usuario, cargando]);

    const favoritos = datosFavoritos.clave === claveActual && datosFavoritos.listo
        ? datosFavoritos.items
        : [];

    // Guardar favoritos en localStorage o Firestore
    useEffect(() => {
        if (
            cargando ||
            !datosFavoritos.listo ||
            datosFavoritos.clave !== claveActual
        ) {
            return;
        }

        const guardarFavoritos = async () => {
            try {
                if (usuario) {
                    const referencia = doc(db, 'usuarios', usuario.uid);

                    await updateDoc(referencia, {
                        favoritos: datosFavoritos.items
                    });

                    // Eliminar los favoritos temporales solo
                    // después de confirmar que se guardaron.
                    localStorage.removeItem(CLAVE_FAVORITOS);

                } else {
                    localStorage.setItem(
                        CLAVE_FAVORITOS,
                        JSON.stringify(datosFavoritos.items)
                    );
                }
            } catch (error) {
                console.error('Error al guardar favoritos:', error);
            }
        };

        guardarFavoritos();

    }, [datosFavoritos, usuario, cargando, claveActual]);

    // Actualizar favoritos
    const actualizarFavoritos = (actualizar) => {
        setDatosFavoritos((actual) => {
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

    // Agregar o quitar favorito
    const alternarFavorito = (id) => {
        if (id === undefined || id === null) {
            console.error('No se puede guardar un favorito sin ID válido.');
            return;
        }

        const idNormalizado = String(id);

        actualizarFavoritos((actuales) =>
            actuales.includes(idNormalizado)
                ? actuales.filter((favorito) => favorito !== idNormalizado)
                : [...actuales, idNormalizado]
        );
    };

    // Consultar si un producto es favorito
    const esFavorito = (id) =>
        id !== undefined &&
        id !== null &&
        favoritos.includes(String(id));

    // Eliminar todos los favoritos
    const borrarFavoritos = () =>
        actualizarFavoritos(() => []);

    return (
        <FavoritosContext.Provider
            value={{
                favoritos,
                cantidadFavoritos: favoritos.length,
                alternarFavorito,
                esFavorito,
                borrarFavoritos
            }}
        >
            {children}
        </FavoritosContext.Provider>
    );
}
