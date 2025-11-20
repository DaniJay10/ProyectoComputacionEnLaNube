import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../services/pbAuth.ts";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await login(email, password);
      localStorage.setItem("auth", "true");
      navigate("/app", { replace: true });
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : "Credenciales inválidas";

      setError(msg);
    }
  };

  return (
    <div className="container my-4">
      <div className="row justify-content-center">
        <div className="col-12 col-sm-10 col-md-8 col-lg-5">
          <div className="card shadow-sm">
            <div className="card-body">
              <h2 className="h4 mb-3 text-center">Iniciar sesión</h2>

              {error && (
                <div className="alert alert-danger py-2" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={onSubmit}>
                <div className="mb-3">
                  <label className="form-label">Usuario o Correo</label>
                  <input
                    type="text"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="example@gmail.com"
                  />
                </div>

                <div className="mb-2">
                  <label className="form-label">Contraseña</label>
                  <input
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="*****"
                  />
                </div>

                <button type="submit" className="btn btn-primary w-100 mt-3">
                  Entrar
                </button>
              </form>

              <div className="text-center mt-3">
                <small className="text-muted">
                  ¿No tienes una cuenta? <Link to="/register">Regístrate</Link>
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
