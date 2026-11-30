
// src/pages/MiCuenta.jsx

import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

import { auth } from '../firebase/config.js';
import { useAuth } from '../context/useAuth.js';

export default function MiCuenta() {
    const { usuario, perfil } = useAuth();
    const navigate = useNavigate();

    const cerrarSesion = async () => {
        await signOut(auth);
        navigate('/login', { replace: true });
    };

    return (
        <section className="mi-cuenta">
            <h1>Mi cuenta BRUMA</h1>

            <p>¡Hola, {perfil?.nombre}!</p>
            <p>Correo: {usuario?.email}</p>

            <button type="button" onClick={cerrarSesion}>
                Cerrar sesión
            </button>
        </section>
    );
}
