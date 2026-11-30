
// src/components/Auth/RutaProtegida.jsx

import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth.js';

export default function RutaProtegida({
    children,
    rolRequerido
}) {
    const { usuario, perfil, cargando } = useAuth();

    if (cargando) {
        return <p role="status">Verificando acceso a BRUMA...</p>;
    }

    if (!usuario) {
        return <Navigate to="/login" replace />;
    }

    if (!perfil || perfil.activo !== true) {
        return <Navigate to="/login" replace />;
    }

    if (rolRequerido && perfil.rol !== rolRequerido) {
        return <Navigate to="/inicio" replace />;
    }

    return children;
}
