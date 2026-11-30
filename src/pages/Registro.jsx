
// src/pages/Registro.jsx

import { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { Link, useNavigate } from 'react-router-dom';

import { auth, db } from '../firebase/config.js';

export default function Registro() {
    const navigate = useNavigate();

    const [nombre, setNombre] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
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

            navigate('/mi-cuenta', { replace: true });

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
        <section className="registro">
            <div className="registro-contenedor">
                <h1>Crear cuenta BRUMA</h1>
                <p>Registrate para disfrutar de nuestra selección de cafés.</p>

                <form onSubmit={manejarRegistro}>
                    <label htmlFor="nombre">Nombre</label>
                    <input
                        id="nombre"
                        type="text"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        autoComplete="name"
                        required
                    />

                    <label htmlFor="email">Correo electrónico</label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                    />

                    <label htmlFor="password">Contraseña</label>
                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="new-password"
                        minLength={6}
                        required
                    />

                    {error && <p role="alert">{error}</p>}

                    <button type="submit" disabled={enviando}>
                        {enviando ? 'Creando cuenta...' : 'Crear cuenta'}
                    </button>
                </form>

                <p>
                    ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
                </p>
            </div>
        </section>
    );
}
