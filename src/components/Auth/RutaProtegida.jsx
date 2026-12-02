import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/useAuth.js';

export default function RutaProtegida({ children, rolRequerido }) {
    const { usuario, perfil, cargando } = useAuth();
    const location = useLocation();

    if (cargando) {
        return <p role="status">Verificando acceso a BRUMA...</p>;
    }

    if (!usuario) {
        return (
            <Navigate
                to="/login"
                state={{
                    from: location.pathname,
                    checkoutState: location.state,
                }}
                replace
            />
        );
    }

    if (!perfil || perfil.activo !== true) {
        return <Navigate to="/login" replace />;
    }

    if (rolRequerido && perfil.rol !== rolRequerido) {
        return <Navigate to="/inicio" replace />;
    }

    return children;
}