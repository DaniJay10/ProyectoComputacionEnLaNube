import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import emailjs from "@emailjs/browser";

export default function Registro() {

  const [formulario, setFormulario] = useState({
    nombre: "",
    correo: "",
    contraseña: "",
    confirmar: "",
  });

  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate(); 

  const manejarCambio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormulario({ ...formulario, [name]: value });
  };

  const manejarEnvio = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();


    if (!formulario.nombre || !formulario.correo || !formulario.contraseña || !formulario.confirmar) {
      setMensaje("Por favor completa todos los campos.");
      return;
    }

    if (formulario.contraseña !== formulario.confirmar) {
      setMensaje("Las contraseñas no coinciden.");
      return;
    }

    const templateParams = {
      name: formulario.nombre,
      email: formulario.correo
    };

    setCargando(true);

    emailjs
      .send("service_twjejc5", "template_02m14tv", templateParams, "45-UyrP8CYu8JjcsZ")
      .then(() => {
        const correoEnviado = formulario.correo;
        setMensaje(`¡Registro exitoso! Se ha enviado un correo a ${correoEnviado}. Serás redirigido a la página de inicio.`);
        setFormulario({ nombre: "", correo: "", contraseña: "", confirmar: "" });

        setTimeout(() => {
          navigate("/"); 
        }, 10000); // 10 segundos
      })
      .catch((error: unknown) => {
        console.error("Error al enviar el correo:", error);
        if (error instanceof Error) {
          setMensaje(`Hubo un error al enviar el correo: ${error.message}`);
        } else {
          setMensaje("Hubo un error desconocido al enviar el correo.");
        }
      })
      .finally(() => setCargando(false));
  };

  return (
    <div className="container my-4">
      <div className="row justify-content-center">
        <div className="col-12 col-sm-10 col-md-8 col-lg-5">
          <div className="card shadow-sm">
            <div className="card-body">
              <h2 className="h4 mb-3 text-center">Registro de usuario</h2>
              <p className="text-muted text-center">Crea tu cuenta para comenzar a usar la aplicación.</p>

              {mensaje && <div className="alert alert-info py-2">{mensaje}</div>}

              <form onSubmit={manejarEnvio}>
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

                <button type="submit" className="btn btn-primary w-100" disabled={cargando}>
                  {cargando ? "Enviando..." : "Registrarme"}
                </button>
              </form>

              <div className="text-center mt-3">
                <small className="text-muted">
                  ¿Ya tienes una cuenta? <Link to="/login">Inicia sesión</Link>
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}