
import { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
    UserRound,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    AlertCircle
} from 'lucide-react';

import { auth, db } from '../firebase/config.js';
import PlantillaAuth from '../components/Auth/PlantillaAuth.jsx';
import styles from '../css/Cuenta.module.css';

export default function Registro() {
    const navigate = useNavigate();
    const location = useLocation();

    const [nombre, setNombre] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [mostrarPassword, setMostrarPassword] = useState(false);
    const [error, setError] = useState('');
    const [enviando, setEnviando] = useState(false);

    const manejarRegistro = async (evento) => {
        evento.preventDefault();
        setError('');
        setEnviando(true);

        try {
            const credenciales = await createUserWithEmailAndPassword(
                auth,
                email.trim(),
                password
            );

            const nuevoUsuario = credenciales.user;

            await setDoc(doc(db, 'usuarios', nuevoUsuario.uid), {
                nombre: nombre.trim(),
                email: nuevoUsuario.email,
                rol: 'cliente',
                activo: true,
                fechaCreacion: new Date()
            });
            const destino = location.state?.from || '/mi-cuenta';

            navigate(destino, {
                replace: true,
                state: location.state?.checkoutState || null,
            });

        } catch (error) {
            console.error('Error en el registro:', error);

            const mensajes = {
                'auth/email-already-in-use': 'Ese correo ya está registrado.',
                'auth/invalid-email': 'Ingresá un correo válido.',
                'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.'
            };

            setError(
                mensajes[error.code] ||
                'No se pudo crear la cuenta. Intentá nuevamente.'
            );
        } finally {
            setEnviando(false);
        }
    };

    return (
        <PlantillaAuth
            eyebrow="Crear una cuenta"
            titulo="Sumate a BRUMA"
            descripcion="Creá tu cuenta para descubrir nuestra selección de cafés y disfrutar de una experiencia pensada para vos."
            pie={
                <>
                    ¿Ya tenés cuenta?{' '}
                    <Link to="/login">Iniciá sesión</Link>
                </>
            }
        >
            <form
                className={styles.formulario}
                onSubmit={manejarRegistro}
            >
                <div className={styles.campo}>
                    <label
                        className={styles.label}
                        htmlFor="registro-nombre"
                    >
                        Nombre completo
                    </label>

                    <div className={styles.inputContenedor}>
                        <UserRound
                            className={styles.iconoCampo}
                            size={19}
                        />

                        <input
                            className={styles.input}
                            id="registro-nombre"
                            type="text"
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            placeholder="Tu nombre"
                            autoComplete="name"
                            required
                        />
                    </div>
                </div>

                <div className={styles.campo}>
                    <label
                        className={styles.label}
                        htmlFor="registro-email"
                    >
                        Correo electrónico
                    </label>

                    <div className={styles.inputContenedor}>
                        <Mail
                            className={styles.iconoCampo}
                            size={19}
                        />

                        <input
                            className={styles.input}
                            id="registro-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="tu correo electrónico"
                            autoComplete="email"
                            required
                        />
                    </div>
                </div>

                <div className={styles.campo}>
                    <label
                        className={styles.label}
                        htmlFor="registro-password"
                    >
                        Contraseña
                    </label>

                    <div className={styles.inputContenedor}>
                        <LockKeyhole
                            className={styles.iconoCampo}
                            size={19}
                        />

                        <input
                            className={styles.input}
                            id="registro-password"
                            type={mostrarPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Mínimo 6 caracteres"
                            autoComplete="new-password"
                            minLength={6}
                            required
                        />

                        <button
                            className={styles.verPassword}
                            type="button"
                            onClick={() => setMostrarPassword(!mostrarPassword)}
                            aria-label={
                                mostrarPassword
                                    ? 'Ocultar contraseña'
                                    : 'Mostrar contraseña'
                            }
                        >
                            {mostrarPassword
                                ? <EyeOff size={19} />
                                : <Eye size={19} />
                            }
                        </button>
                    </div>
                </div>

                {error && (
                    <p className={styles.error} role="alert">
                        <AlertCircle size={17} />
                        <span>{error}</span>
                    </p>
                )}

                <button
                    className={styles.botonPrincipal}
                    type="submit"
                    disabled={enviando}
                >
                    <span>
                        {enviando ? 'Creando cuenta...' : 'Crear mi cuenta'}
                    </span>

                    {!enviando && <ArrowRight size={18} />}
                </button>
            </form>
        </PlantillaAuth>
    );
}
