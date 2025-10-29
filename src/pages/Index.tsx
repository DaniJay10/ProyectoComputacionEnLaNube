import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Index() {
  const navigate = useNavigate();

  useEffect(() => {
    const isAuth = localStorage.getItem("auth") === "true";
    if (!isAuth) navigate("/login", { replace: true });
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("auth");
    navigate("/login", { replace: true });
  };

  return (
    <main className="container py-4">
      <div className="mb-3 d-flex gap-2">
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={handleLogout}
          aria-label="Cerrar sesión"
        >
          ← Cerrar sesión
        </button>
      </div>

      <h1 className="h5 mb-3">Página principal</h1>
      <p className="text-muted">
        Aquí alguien hará la pagina principal. Yeimy o Kevin {} 👀
      </p>
    </main>
  );
  
}
