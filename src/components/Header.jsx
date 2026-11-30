
import { useEffect, useRef, useState } from 'react';
import {
    Link,
    NavLink,
    useLocation,
    useNavigate
} from 'react-router-dom';

import { signOut } from 'firebase/auth';
import { auth } from '../firebase/config.js';

import Styles from '../css/Header.module.css';
import { useCart } from './Cart/UseCart';
import { useFavoritos } from '../utils/useFavoritos';
import { useAuth } from '../context/useAuth.js';

const LINKS = [
    { to: '/', label: 'Inicio', end: true },
    { to: '/productos', label: 'Productos' },
    { to: '/nosotros', label: 'Sobre Nosotros' },
    { to: '/contacto', label: 'Contacto' },
];

/* Iconos SVG inline */
function Icono({ children, size = 22 }) {
    return (
        <svg
            viewBox="0 0 24 24"
            width={size}
            height={size}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
        >
            {children}
        </svg>
    );
}

const IconoCorazon = () => (
    <Icono>
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    </Icono>
);

const IconoUsuario = () => (
    <Icono>
        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
    </Icono>
);

const IconoBolsa = () => (
    <Icono>
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
        <path d="M3 6h18" />
        <path d="M16 10a4 4 0 0 1-8 0" />
    </Icono>
);

const IconoSalir = () => (
    <Icono size={19}>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" y1="12" x2="9" y2="12" />
    </Icono>
);

const IconoPanel = () => (
    <Icono size={19}>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M9 3v18M9 9h12" />
    </Icono>
);

const IconoChevron = () => (
    <Icono size={15}>
        <path d="m6 9 6 6 6-6" />
    </Icono>
);

export default function Header() {
    const { getCartQuantity } = useCart();
    const { cantidadFavoritos } = useFavoritos();
    const { usuario, perfil } = useAuth();

    const totalItems = getCartQuantity();

    const [menuOpen, setMenuOpen] = useState(false);
    const [menuUsuarioOpen, setMenuUsuarioOpen] = useState(false);
    const [conScroll, setConScroll] = useState(false);

    const { pathname } = useLocation();
    const navigate = useNavigate();
    const menuUsuarioRef = useRef(null);

    const esAdmin = usuario && perfil?.rol === 'admin';

    const nombreUsuario = esAdmin
        ? (perfil?.nombre || 'Administrador')
        : (perfil?.nombre || usuario?.email?.split('@')[0] || 'Mi cuenta');

    const transparente = pathname === '/' && !conScroll && !menuOpen;

    

    const alternarMenu = () => setMenuOpen((abierto) => !abierto);

    const claseLink = ({ isActive }) =>
        [Styles.navLink, isActive && Styles.navLinkActive]
            .filter(Boolean)
            .join(' ');

    // Scroll del encabezado
    useEffect(() => {
        const alHacerScroll = () => setConScroll(window.scrollY > 24);

        alHacerScroll();
        window.addEventListener('scroll', alHacerScroll, { passive: true });

        return () => window.removeEventListener('scroll', alHacerScroll);
    }, []);

    // Cerrar menú móvil con Escape
    useEffect(() => {
        if (!menuOpen) return;

        const alPresionar = (e) => {
            if (e.key === 'Escape') setMenuOpen(false);
        };

        document.addEventListener('keydown', alPresionar);

        return () => document.removeEventListener('keydown', alPresionar);
    }, [menuOpen]);

    // Cerrar desplegable de usuario al hacer clic afuera o presionar Escape
    useEffect(() => {
        if (!menuUsuarioOpen) return;

        const cerrarAlHacerClickAfuera = (e) => {
            if (
                menuUsuarioRef.current &&
                !menuUsuarioRef.current.contains(e.target)
            ) {
                setMenuUsuarioOpen(false);
            }
        };

        const cerrarConEscape = (e) => {
            if (e.key === 'Escape') setMenuUsuarioOpen(false);
        };

        document.addEventListener('mousedown', cerrarAlHacerClickAfuera);
        document.addEventListener('keydown', cerrarConEscape);

        return () => {
            document.removeEventListener('mousedown', cerrarAlHacerClickAfuera);
            document.removeEventListener('keydown', cerrarConEscape);
        };
    }, [menuUsuarioOpen]);

    const cerrarSesion = async () => {
        try {
            await signOut(auth);
            setMenuUsuarioOpen(false);
            setMenuOpen(false);
            navigate('/login', { replace: true });
        } catch (error) {
            console.error('Error al cerrar sesión:', error);
        }
    };

    const irAUnaOpcion = () => {
        setMenuUsuarioOpen(false);
        setMenuOpen(false);
    };

    return (
        <header
            className={`${Styles.header} ${
                transparente ? Styles.headerTransparente : ''
            }`}
        >
            <div className={Styles.contenedor}>

                {/* Logo */}
                <Link
                    to="/"
                    className={Styles.logo}
                    onClick={irAUnaOpcion}
                    aria-label="BRUMA, café de especialidad. Ir al inicio"
                >
                    <span className={Styles.logoTitulo}>BRUMA</span>
                    <span className={Styles.logoSubtitulo}>
                        Café de especialidad
                    </span>
                </Link>

                {/* Navegación principal */}
                <nav
                    id="menu-principal"
                    aria-label="Principal"
                    className={`${Styles.nav} ${
                        menuOpen ? Styles.navOpen : ''
                    }`}
                >
                    {LINKS.map(({ to, label, end }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={end}
                            className={claseLink}
                            onClick={irAUnaOpcion}
                        >
                            {label}
                        </NavLink>
                    ))}
                </nav>

                {/* Acciones */}
                <div className={Styles.acciones}>

                    <Link
                        to="/favoritos"
                        className={Styles.iconoBoton}
                        aria-label={
                            cantidadFavoritos > 0
                                ? `Favoritos, ${cantidadFavoritos} cafés guardados`
                                : 'Mis favoritos'
                        }
                        onClick={irAUnaOpcion}
                    >
                        <IconoCorazon />
                        {cantidadFavoritos > 0 && (
                            <span className={Styles.badge} aria-hidden="true">
                                {cantidadFavoritos}
                            </span>
                        )}
                    </Link>

                    {/* Usuario y menú desplegable */}
                    {usuario ? (
                        <div
                            className={Styles.usuarioContenedor}
                            ref={menuUsuarioRef}
                        >
                            <button
                                type="button"
                                className={Styles.usuarioBoton}
                                onClick={() => setMenuUsuarioOpen((abierto) => !abierto)}
                                aria-expanded={menuUsuarioOpen}
                                aria-haspopup="true"
                                aria-label="Abrir menú de usuario"
                            >
                                <IconoUsuario />
                                <span className={Styles.usuarioNombre}>
                                    {nombreUsuario}
                                </span>
                                <IconoChevron />
                            </button>

                            {menuUsuarioOpen && (
                                <div className={Styles.usuarioDropdown}>
                                    <div className={Styles.usuarioInfo}>
                                        <span className={Styles.usuarioInfoNombre}>
                                            {nombreUsuario}
                                        </span>
                                        <span className={Styles.usuarioInfoRol}>
                                            {esAdmin ? 'Administrador' : 'Cliente'}
                                        </span>
                                    </div>

                                    <div className={Styles.dropdownSeparador} />

                                    {esAdmin ? (
                                        <Link
                                            to="/gestion"
                                            className={Styles.dropdownLink}
                                            onClick={irAUnaOpcion}
                                        >
                                            <IconoPanel />
                                            <span>Administración</span>
                                        </Link>
                                    ) : (
                                        <>
                                            <Link
                                                to="/mi-cuenta"
                                                className={Styles.dropdownLink}
                                                onClick={irAUnaOpcion}
                                            >
                                                <IconoUsuario />
                                                <span>Mis datos</span>
                                            </Link>

                                            <Link
                                                to="/mi-cuenta"
                                                className={Styles.dropdownLink}
                                                onClick={irAUnaOpcion}
                                            >
                                                <IconoBolsa />
                                                <span>Mis compras</span>
                                            </Link>
                                        </>
                                    )}

                                    <div className={Styles.dropdownSeparador} />

                                    <button
                                        type="button"
                                        className={`${Styles.dropdownLink} ${Styles.dropdownCerrar}`}
                                        onClick={cerrarSesion}
                                    >
                                        <IconoSalir />
                                        <span>Cerrar sesión</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link
                            to="/login"
                            className={Styles.iconoBoton}
                            aria-label="Ingresar"
                            onClick={irAUnaOpcion}
                        >
                            <IconoUsuario />
                        </Link>
                    )}

                    <Link
                        to="/carrito"
                        className={Styles.iconoBoton}
                        aria-label={
                            totalItems > 0
                                ? `Carrito, ${totalItems} productos`
                                : 'Carrito'
                        }
                        onClick={irAUnaOpcion}
                    >
                        <IconoBolsa />
                        {totalItems > 0 && (
                            <span className={Styles.badge} aria-hidden="true">
                                {totalItems}
                            </span>
                        )}
                    </Link>

                    {/* Hamburguesa móvil */}
                    <button
                        type="button"
                        className={Styles.menuButton}
                        onClick={alternarMenu}
                        aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
                        aria-expanded={menuOpen}
                        aria-controls="menu-principal"
                    >
                        <span></span>
                        <span></span>
                        <span></span>
                    </button>
                </div>
            </div>
        </header>
    );
}
