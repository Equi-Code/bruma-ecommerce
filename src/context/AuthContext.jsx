import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config.js';
import { AuthContext } from './auth-context.js';

export function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(null);
    const [perfil, setPerfil] = useState(null);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        const cancelarSuscripcion = onAuthStateChanged(
            auth,
            async (usuarioFirebase) => {
                setCargando(true);

                try {
                    if (usuarioFirebase) {
                        const referencia = doc(
                            db,
                            'usuarios',
                            usuarioFirebase.uid
                        );

                        const documento = await getDoc(referencia);

                        setUsuario(usuarioFirebase);
                        setPerfil(
                            documento.exists() ? documento.data() : null
                        );
                    } else {
                        setUsuario(null);
                        setPerfil(null);
                    }
                } catch (error) {
                    console.error(
                        'Error al recuperar el perfil:',
                        error
                    );

                    setUsuario(usuarioFirebase);
                    setPerfil(null);
                } finally {
                    setCargando(false);
                }
            }
        );

        return () => cancelarSuscripcion();
    }, []);

    return (
        <AuthContext.Provider
            value={{ usuario, perfil, cargando }}
        >
            {children}
        </AuthContext.Provider>
    );
}
