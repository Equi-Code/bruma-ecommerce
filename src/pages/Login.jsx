
// src/pages/Login.jsx

import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { Link, useNavigate } from 'react-router-dom';

import { auth, db } from '../firebase/config.js';

export default function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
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
                navigate('/mi-cuenta', { replace: true });
            } else {
                throw new Error('El perfil no tiene un rol válido.');
            }

        } catch (error) {
            console.error('Error al iniciar sesión:', error);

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
        <section className="login">
            <div className="login-contenedor">
                <h1>Bienvenido a BRUMA</h1>
                <p>Ingresá a tu cuenta para continuar tu experiencia.</p>

                <form onSubmit={manejarLogin}>
                    <label htmlFor="login-email">Correo electrónico</label>
                    <input
                        id="login-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                    />

                    <label htmlFor="login-password">Contraseña</label>
                    <input
                        id="login-password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                    />

                    {error && <p role="alert">{error}</p>}

                    <button type="submit" disabled={enviando}>
                        {enviando ? 'Ingresando...' : 'Ingresar'}
                    </button>
                </form>

                <p>
                    ¿Todavía no tenés cuenta?{' '}
                    <Link to="/registro">Registrate</Link>
                </p>
            </div>
        </section>
    );
}
