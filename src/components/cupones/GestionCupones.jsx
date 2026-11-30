
import { useEffect, useState } from 'react';

import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    query,
    serverTimestamp,
    where
} from 'firebase/firestore';

import { db } from '../../firebase/config.js';
import Styles from '../../css/Gestion.module.css';

async function obtenerCupones() {
    const referencia = collection(db, 'cupones');
    const respuesta = await getDocs(referencia);

    return respuesta.docs.map((documento) => ({
        ...documento.data(),
        firestoreId: documento.id
    }));
}

export default function GestionCupones() {
    const [cupones, setCupones] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [eliminando, setEliminando] = useState(null);

    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');
    const [intento, setIntento] = useState(0);

    const [formulario, setFormulario] = useState({
        codigo: '',
        tipoDescuento: 'porcentaje',
        valor: '10',
        activo: true
    });

    useEffect(() => {
        let activo = true;

        async function cargarCupones() {
            try {
                const datos = await obtenerCupones();

                if (activo) {
                    setCupones(datos);
                    setError('');
                }
            } catch (err) {
                console.error('Error al cargar cupones:', err);

                if (activo) {
                    setError('No pudimos cargar los cupones. Intentá nuevamente.');
                }
            } finally {
                if (activo) {
                    setCargando(false);
                }
            }
        }

        cargarCupones();

        return () => {
            activo = false;
        };
    }, [intento]);

    const manejarCambio = (evento) => {
        const { name, value, type, checked } = evento.target;

        setFormulario((actual) => ({
            ...actual,
            [name]: type === 'checkbox' ? checked : value
        }));

        setError('');
        setMensaje('');
    };

    const crearCupon = async (evento) => {
        evento.preventDefault();

        if (guardando) return;

        const codigo = formulario.codigo.trim().toUpperCase();
        const valor = Number(formulario.valor);

        if (!codigo) {
            setError('Ingresá un código para el cupón.');
            return;
        }

        if (!/^[A-Z0-9_-]+$/.test(codigo)) {
            setError('Usá solamente letras, números, guiones o guiones bajos.');
            return;
        }

        if (!Number.isFinite(valor) || valor <= 0) {
            setError('El descuento debe ser un número mayor que cero.');
            return;
        }

        if (formulario.tipoDescuento === 'porcentaje' && valor > 100) {
            setError('El porcentaje de descuento no puede superar el 100%.');
            return;
        }

        try {
            setGuardando(true);
            setError('');
            setMensaje('');

            const referencia = collection(db, 'cupones');

            const consultaDuplicado = query(
                referencia,
                where('codigo', '==', codigo)
            );

            const duplicados = await getDocs(consultaDuplicado);

            if (!duplicados.empty) {
                setError('Ya existe un cupón con ese código.');
                return;
            }

            await addDoc(referencia, {
                codigo,
                tipoDescuento: formulario.tipoDescuento,
                valor,
                activo: formulario.activo,
                fechaCreacion: serverTimestamp()
            });

            const datosActualizados = await obtenerCupones();
            setCupones(datosActualizados);

            setFormulario({
                codigo: '',
                tipoDescuento: 'porcentaje',
                valor: '10',
                activo: true
            });

            setMensaje('Cupón creado correctamente.');
        } catch (err) {
            console.error('Error al crear cupón:', err);
            setError('No se pudo crear el cupón. Intentá nuevamente.');
        } finally {
            setGuardando(false);
        }
    };

    const eliminarCupon = async (cupon) => {
        if (eliminando) return;

        const confirmar = window.confirm(
            `¿Querés eliminar el cupón ${cupon.codigo}? Esta acción no se puede deshacer.`
        );

        if (!confirmar) return;

        try {
            setEliminando(cupon.firestoreId);
            setError('');
            setMensaje('');

            await deleteDoc(doc(db, 'cupones', cupon.firestoreId));

            setCupones((actuales) =>
                actuales.filter(
                    (item) => item.firestoreId !== cupon.firestoreId
                )
            );

            setMensaje('Cupón eliminado correctamente.');
        } catch (err) {
            console.error('Error al eliminar cupón:', err);
            setError('No se pudo eliminar el cupón. Intentá nuevamente.');
        } finally {
            setEliminando(null);
        }
    };

    const reintentarCarga = () => {
        setCargando(true);
        setError('');
        setIntento((anterior) => anterior + 1);
    };

    const formatearDescuento = (cupon) => {
        if (cupon.tipoDescuento === 'porcentaje') {
            return `${cupon.valor}%`;
        }

        return new Intl.NumberFormat('es-AR', {
            style: 'currency',
            currency: 'ARS',
            maximumFractionDigits: 0
        }).format(Number(cupon.valor) || 0);
    };

    return (
        <section className={Styles.panelCupones}>
            <header className={Styles.encabezadoCupones}>
                <div>
                    <span className={Styles.sobreTitulo}>
                        BRUMA · PROMOCIONES
                    </span>

                    <h2>Gestión de cupones</h2>

                    <p>
                        Creá y administrá códigos de descuento para tus clientes.
                    </p>
                </div>

                <span className={Styles.totalCupones}>
                    {cupones.length} {cupones.length === 1 ? 'cupón' : 'cupones'}
                </span>
            </header>

            <form
                className={Styles.formularioCupon}
                onSubmit={crearCupon}
            >
                <div className={Styles.campoCupon}>
                    <label htmlFor="codigo-cupon">Código del cupón</label>
                    <input
                        id="codigo-cupon"
                        name="codigo"
                        type="text"
                        value={formulario.codigo}
                        onChange={manejarCambio}
                        placeholder="Ej. BRUMA10"
                        maxLength={30}
                        autoComplete="off"
                        required
                    />
                </div>

                <div className={Styles.campoCupon}>
                    <label htmlFor="tipo-descuento">Tipo de descuento</label>
                    <select
                        id="tipo-descuento"
                        name="tipoDescuento"
                        value={formulario.tipoDescuento}
                        onChange={manejarCambio}
                    >
                        <option value="porcentaje">Porcentaje (%)</option>
                        <option value="fijo">Importe fijo ($)</option>
                    </select>
                </div>

                <div className={Styles.campoCupon}>
                    <label htmlFor="valor-cupon">Valor</label>
                    <input
                        id="valor-cupon"
                        name="valor"
                        type="number"
                        min="0.01"
                        max={formulario.tipoDescuento === 'porcentaje' ? 100 : undefined}
                        step="0.01"
                        value={formulario.valor}
                        onChange={manejarCambio}
                        required
                    />
                </div>

                <label className={Styles.estadoCupon}>
                    <input
                        type="checkbox"
                        name="activo"
                        checked={formulario.activo}
                        onChange={manejarCambio}
                    />
                    Cupón activo
                </label>

                <button
                    type="submit"
                    className={Styles.botonPrincipal}
                    disabled={guardando}
                >
                    {guardando ? 'Guardando...' : '＋ Crear cupón'}
                </button>
            </form>

            {error && (
                <p className={Styles.mensajeCuponError} role="alert">
                    {error}
                </p>
            )}

            {mensaje && (
                <p className={Styles.mensajeCuponExito} role="status">
                    {mensaje}
                </p>
            )}

            {cargando ? (
                <div className={Styles.estadoVacio} role="status">
                    <p>Cargando cupones...</p>
                </div>
            ) : error && cupones.length === 0 ? (
                <div className={Styles.estadoVacio}>
                    <p>No se pudo consultar la colección de cupones.</p>
                    <button
                        type="button"
                        className={Styles.botonSecundario}
                        onClick={reintentarCarga}
                    >
                        Reintentar
                    </button>
                </div>
            ) : cupones.length === 0 ? (
                <div className={Styles.estadoVacio}>
                    <h2>Todavía no hay cupones</h2>
                    <p>Creá el primero desde el formulario.</p>
                </div>
            ) : (
                <div className={Styles.listaCupones}>
                    {cupones.map((cupon) => (
                        <article
                            className={Styles.filaCupon}
                            key={cupon.firestoreId}
                        >
                            <div className={Styles.datosCupon}>
                                <strong>{cupon.codigo}</strong>
                                <span>
                                    {cupon.tipoDescuento === 'porcentaje'
                                        ? 'Descuento porcentual'
                                        : 'Descuento de importe fijo'}
                                </span>
                            </div>

                            <strong className={Styles.valorCupon}>
                                {formatearDescuento(cupon)}
                            </strong>

                            <span
                                className={
                                    cupon.activo
                                        ? Styles.cuponActivo
                                        : Styles.cuponInactivo
                                }
                            >
                                {cupon.activo ? 'Activo' : 'Inactivo'}
                            </span>

                            <button
                                type="button"
                                className={Styles.botonEliminarCupon}
                                onClick={() => eliminarCupon(cupon)}
                                disabled={eliminando !== null}
                                aria-label={`Eliminar cupón ${cupon.codigo}`}
                                title="Eliminar cupón"
                            >
                                {eliminando === cupon.firestoreId
                                    ? 'Eliminando...'
                                    : 'Eliminar'}
                            </button>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
