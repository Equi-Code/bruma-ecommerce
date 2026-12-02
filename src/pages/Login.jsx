
import { useState } from 'react';
import {
    signInWithEmailAndPassword,
    signOut
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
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

export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [mostrarPassword, setMostrarPassword] = useState(false);
    const [error, setError] = useState('');
    const [enviando, setEnviando] = useState(false);

    const manejarLogin = async (evento) => {
        evento.preventDefault();
        setError('');
        setEnviando(true);

        try {
            const credenciales = await signInWithEmailAndPassword(
                auth,
                email.trim(),
                password
            );

            const usuario = credenciales.user;
            const referencia = doc(db, 'usuarios', usuario.uid);
            const documento = await getDoc(referencia);

            if (!documento.exists()) {
                throw new Error('La cuenta no tiene un perfil registrado.');
            }

            const perfil = documento.data();

            if (perfil.activo !== true) {
                throw new Error('Esta cuenta se encuentra desactivada.');
            }

            if (perfil.rol === 'admin') {
                navigate('/gestion', { replace: true });
            } else if (perfil.rol === 'cliente') {
                const destino = location.state?.from || '/mi-cuenta';
                const estadoCompra = location.state?.checkoutState;

                navigate(destino, {
                    replace: true,
                    state: estadoCompra || null,
                });
            } else {    
                throw new Error('El perfil no tiene un rol válido.');
            }

        } catch (error) {
            console.error('Error al iniciar sesión:', error);

            if (!error.code?.startsWith('auth/')) {
                await signOut(auth).catch(() => { });
            }

            const mensajes = {
                'auth/invalid-credential': 'Correo o contraseña incorrectos.',
                'auth/invalid-email': 'El correo electrónico no es válido.',
                'auth/too-many-requests': 'Demasiados intentos. Probá más tarde.',
                'auth/network-request-failed': 'Revisá tu conexión a internet.'
            };

            setError(
                mensajes[error.code] ||
                error.message ||
                'No se pudo iniciar sesión.'
            );
        } finally {
            setEnviando(false);
        }
    };

    return (
        <PlantillaAuth
            eyebrow="Acceso a tu cuenta"
            titulo="Bienvenido a BRUMA"
            descripcion="Ingresá a tu cuenta para descubrir nuestros cafés, consultar tus datos y seguir tus compras."
            pie={
                <>
                    ¿Todavía no tenés cuenta?{' '}
                    <Link
                        to="/registro"
                        state={location.state}
                    >
                        Creá tu cuenta BRUMA
                    </Link>
                </>
            }
        >
            <form
                className={styles.formulario}
                onSubmit={manejarLogin}
            >
                <div className={styles.campo}>
                    <label
                        className={styles.label}
                        htmlFor="login-email"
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
                            id="login-email"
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
                        htmlFor="login-password"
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
                            id="login-password"
                            type={mostrarPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Ingresá tu contraseña"
                            autoComplete="current-password"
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

                <div className={styles.formOpciones}>
                    <span>Acceso para clientes y administradores</span>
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
                        {enviando ? 'Validando credenciales...' : 'Ingresar a BRUMA'}
                    </span>

                    {!enviando && <ArrowRight size={18} />}
                </button>
            </form>
        </PlantillaAuth>
    );
}

