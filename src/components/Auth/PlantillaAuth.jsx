
import { Link } from 'react-router-dom';
import {
    ArrowLeft,
    Bean,
    FlaskConical,
    LockKeyhole,
    Package,
    Store,
} from 'lucide-react';

import styles from '../../css/Cuenta.module.css';

export default function PlantillaAuth({
    titulo,
    descripcion,
    eyebrow,
    children,
    pie
}) {
    return (
        <section className={styles.authPagina}>
            {/* Barra informativa */}
            <div className={styles.barraEstado}>
                <div className={styles.estadoInterno}>
                    <div className={styles.estadoUbicacion}>
                        <span className={styles.estadoPunto} />
                        <span>BRUMA • Buenos Aires</span>
                        <span className={styles.separador}>/</span>
                        <span>Café de especialidad</span>
                    </div>

                    <div className={styles.estadoSeguridad}>
                        <LockKeyhole size={14} />
                        <span>Acceso seguro</span>
                        <span className={styles.separador}>•</span>
                        <span>Experiencia BRUMA</span>
                    </div>
                </div>
            </div>

            <main className={styles.authMain}>
                {/* Navegación contextual */}
                <div className={styles.migas}>
                    <Link to="/inicio">Inicio</Link>
                    <span>/</span>
                    <span>Mi cuenta</span>
                    <span>/</span>
                    <strong>{eyebrow}</strong>
                </div>

                {/* Composición principal */}
                <div className={styles.authGrid}>
                    {/* Columna editorial */}
                    <aside className={styles.panelEditorial}>
                        <div className={styles.fotoEditorial}>
                            <div className={styles.fotoTexto}>
                                <span className={styles.etiquetaFoto}>
                                    ORIGEN &amp; TOSTADO
                                </span>

                                <h2>
                                    El ritual empieza
                                    <br />
                                    con el origen.
                                </h2>
                            </div>
                        </div>

                        <div className={styles.editorialContenido}>
                            <div>
                                <span className={styles.sobrelinea}>
                                    LA EXPERIENCIA BRUMA
                                </span>

                                <h3>Una pausa con identidad</h3>

                                <p>
                                    Seleccionamos cafés de especialidad
                                    y cuidamos cada detalle para que
                                    disfrutes una experiencia única en cada taza.
                                </p>
                            </div>

                            <div className={styles.infoEditorial}>
                                <div className={styles.infoSuperior}>
                                    <span>FILOSOFÍA BRUMA</span>
                                    <span>ORIGEN · CALIDAD</span>
                                </div>

                                <div className={styles.barraDecorativa}>
                                    <span />
                                </div>

                                <div className={styles.infoInferior}>
                                    <span>Selección cuidada</span>
                                    <strong>Café de especialidad</strong>
                                </div>
                            </div>

                            <div className={styles.fraseEditorial}>
                                <Bean size={18} />
                                <p>
                                    “Cada origen tiene algo que contar.
                                    Descubrilo en cada taza.”
                                </p>
                            </div>
                        </div>
                    </aside>

                    {/* Columna de autenticación */}
                    <div className={styles.panelFormulario}>
                        <header className={styles.formCabecera}>
                            <div className={styles.formEtiqueta}>
                                <span>{eyebrow}</span>
                                <span className={styles.puntoSeparador} />
                                <span>CUENTA BRUMA</span>
                            </div>

                            <h1>{titulo}</h1>

                            <p>{descripcion}</p>
                        </header>

                        <div className={styles.formContenido}>
                            {children}
                        </div>

                        <div className={styles.formPie}>
                            {pie}
                        </div>

                        <Link
                            to="/inicio"
                            className={styles.volverTienda}
                        >
                            <ArrowLeft size={16} />
                            <span>Volver a la tienda BRUMA</span>
                        </Link>
                    </div>
                </div>

                {/* Tarjetas inferiores */}
                <div className={styles.tarjetasInfo}>
                    <article className={styles.tarjetaInfo}>
                        <div className={styles.iconoInfo}>
                            <Package size={20} />
                        </div>

                        <div>
                            <h3>Selección de origen</h3>
                            <p>
                                Cafés seleccionados para descubrir
                                nuevos aromas y sabores.
                            </p>
                        </div>
                    </article>

                    <article className={styles.tarjetaInfo}>
                        <div className={styles.iconoInfo}>
                            <FlaskConical size={20} />
                        </div>

                        <div>
                            <h3>Perfiles sensoriales</h3>
                            <p>
                                Conocé las características y notas
                                de cada variedad.
                            </p>
                        </div>
                    </article>

                    <article className={styles.tarjetaInfo}>
                        <div className={styles.iconoInfo}>
                            <Store size={20} />
                        </div>

                        <div>
                            <h3>Tu espacio BRUMA</h3>
                            <p>
                                Accedé a tus datos y seguí tus compras
                                desde tu cuenta.
                            </p>
                        </div>
                    </article>
                </div>
            </main>
        </section>
    );
}
