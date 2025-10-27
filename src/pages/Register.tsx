import { Link } from "react-router-dom";

export default function Register() {
  return (
    <main className="container py-4">
      <div className="mb-3">
        <Link
          to="/login"
          className="btn btn-outline-secondary btn-sm"
          aria-label="Volver al login"
        >
          ← Volver
        </Link>
      </div>
      <h1 className="h5 mb-3">Registro</h1>
      <p className="text-muted">Aqui alguien hara el registro</p>
    </main>
  );
}
