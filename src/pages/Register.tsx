import { useState } from "react";
import { Link } from "react-router-dom";

export default function Registro() {
    // Estados para guardar los datos del formulario
    const [formulario, setFormulario] = useState({
        nombre: "",
        correo: "",
        contraseña: "",
        confirmar: "",
    });

    const [mensaje, setMensaje] = useState("");

    const manejarCambio = (e) => {
        const { name, value } = e.target;
        setFormulario({
            ...formulario,
            [name]: value,
        });
    };

    const manejarEnvio = (e) => {
        e.preventDefault();

        // Validaciones 
        if (!formulario.nombre || !formulario.correo || !formulario.contraseña || !formulario.confirmar) {
            setMensaje("Por favor completa todos los campos.");
            return;
        }

        if (formulario.contraseña !== formulario.confirmar) {
            setMensaje("Las contraseñas no coinciden.");
            return;
        }

        console.log("Datos del registro:", formulario);

        setFormulario({ nombre: "", correo: "", contraseña: "", confirmar: "" });
        setMensaje("Registro realizado correctamente.");
    };

    return (
        <main className="container py-4">
            <div className="mb-3">
                <Link
                    to="/login"
                    className="btn btn-outline-secondary btn-sm"
                    aria-label="Volver al login"
                >
                    ← Volver al inicio de sesión
                </Link>
            </div>

            <h1 className="h4 mb-3 text-center">Registro de usuario</h1>
            <p className="text-muted text-center">
                Crea tu cuenta para comenzar a usar la aplicación.
            </p>

            <form onSubmit={manejarEnvio} className="mx-auto" style={{ maxWidth: "400px" }}>
                <div className="mb-3">
                    <label className="form-label">Nombre completo</label>
                    <input
                        type="text"
                        className="form-control"
                        name="nombre"
                        value={formulario.nombre}
                        onChange={manejarCambio}
                        placeholder="Ejemplo: Ana Pérez"
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label">Correo electrónico</label>
                    <input
                        type="email"
                        className="form-control"
                        name="correo"
                        value={formulario.correo}
                        onChange={manejarCambio}
                        placeholder="ejemplo@correo.com"
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label">Contraseña</label>
                    <input
                        type="password"
                        className="form-control"
                        name="contraseña"
                        value={formulario.contraseña}
                        onChange={manejarCambio}
                        placeholder="********"
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label">Confirmar contraseña</label>
                    <input
                        type="password"
                        className="form-control"
                        name="confirmar"
                        value={formulario.confirmar}
                        onChange={manejarCambio}
                        placeholder="********"
                    />
                </div>

                {mensaje && <div className="alert alert-info py-2">{mensaje}</div>}

                <button type="submit" className="btn btn-primary w-100">
                    Registrarme
                </button>
            </form>
        </main>
    );
}
