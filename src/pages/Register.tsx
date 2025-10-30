import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/pbUsers";
import { Modal, Button } from "react-bootstrap";

//Funcion para verificar usuario y guardarlo en pocketbase
function makeUsername(nombre: string, correo: string): string {
  const base = (nombre?.trim() || correo.split("@")[0]).toLowerCase();
  const cleaned = base.replace(/[^a-z0-9_]/g, "_");
  const collapsed = cleaned.replace(/_+/g, "_");
  const trimmed = collapsed.slice(0, 30);
  const finalU =
    trimmed.replace(/^_+/, "") || "user_" + Math.floor(Math.random() * 10000);
  return finalU;
}

export default function Registro() {
  const [formulario, setFormulario] = useState({
    nombre: "",
    correo: "",
    contraseña: "",
    confirmar: "",
  });
  const navigate = useNavigate();
  const [mensaje, setMensaje] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  const manejarCambio = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormulario({
      ...formulario,
      [name]: value,
    });
  };

  const manejarEnvio = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMensaje("");

    if (
      !formulario.nombre ||
      !formulario.correo ||
      !formulario.contraseña ||
      !formulario.confirmar
    ) {
      setMensaje("Por favor completa todos los campos.");
      return;
    }
    if (formulario.contraseña !== formulario.confirmar) {
      setMensaje("Las contraseñas no coinciden.");
      return;
    }

    try {
      const username = makeUsername(formulario.nombre, formulario.correo);

      await registerUser({
        email: formulario.correo.trim(),
        password: formulario.contraseña,
        passwordConfirm: formulario.confirmar,
        username,
      });

      setFormulario({ nombre: "", correo: "", contraseña: "", confirmar: "" });
      setMensaje("");
      setShowSuccess(true);
    } catch (err: any) {
      setMensaje(err?.message ?? "No se pudo registrar. Intenta de nuevo.");
    }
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

      <form
        onSubmit={manejarEnvio}
        className="mx-auto"
        style={{ maxWidth: "400px" }}
      >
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

      {/* MODAL DE CONFIRMACION */}
      <Modal show={showSuccess} onHide={() => setShowSuccess(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Registro exitoso</Modal.Title>
        </Modal.Header>
        <Modal.Body>Tu cuenta fue creada correctamente.</Modal.Body>
        <Modal.Footer>
          <Button
            variant="primary"
            onClick={() => {
              setShowSuccess(false);
              navigate("/login", { replace: true });
            }}
          >
            Aceptar
          </Button>
        </Modal.Footer>
      </Modal>
    </main>
  );
}
