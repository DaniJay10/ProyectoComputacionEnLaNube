import React, { useState, useEffect } from "react";
import {
  Button,
  Modal,
  Card,
  Container,
  Row,
  Col,
  Form,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import Historial, { type Gasto, type Ingreso } from "../components/Historial";

import {
  createGasto,
  listGastos,
  updateGasto,
  type GastoRecord,
  type GastoInput,
} from "../services/pbGastos";

import {
  createIngreso,
  listIngresos,
  updateIngreso,
  type IngresoRecord,
} from "../services/pbIngresos";

import { logout } from "../Auth";
import { Toast, ToastContainer } from "react-bootstrap";
import Registros from "./Registros";

const Index: React.FC = () => {
  const navigate = useNavigate();

  // Historial
  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [ingresos, setIngresos] = useState<Ingreso[]>([]);

  // Toast para crear/editar
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const handleShowToast = (message: string) => {
    setToastMessage(message);
    setShowToast(true);

    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };

  // Estados para edición
  const [gastoEditando, setGastoEditando] = useState<GastoRecord | null>(null);
  const [ingresoEditando, setIngresoEditando] = useState<IngresoRecord | null>(
    null
  );

  // Vista actual
  const [view, setView] = useState<
    "menu" | "gasto" | "ingreso" | "historial" | "misRegistros"
  >("menu");

  // Campos de gasto
  const [gastoValor, setGastoValor] = useState("");
  const [gastoCategoria, setGastoCategoria] = useState("");
  const [gastoTipo, setGastoTipo] = useState("");
  const [gastoDescripcion, setGastoDescripcion] = useState("");

  // Campos de ingreso
  const [ingresoValor, setIngresoValor] = useState("");

  // Modal logout
  const [showConfirmLogout, setShowConfirmLogout] = useState(false);

  const formatoCOP = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
  });

  // Cargar datos para la vista de Historial
  useEffect(() => {
    if (view !== "historial") return;

    let cancelado = false;
    (async () => {
      try {
        const [pbIngresos, pbGastos] = await Promise.all([
          listIngresos(),
          listGastos(),
        ]);
        if (cancelado) return;

        const uiIngresos: Ingreso[] = pbIngresos.map((r, i) => ({
          id: i,
          valor: r.valor,
          fecha: new Date(r.fecha).toLocaleDateString(),
        }));

        const uiGastos: Gasto[] = pbGastos.map((r, i) => ({
          id: i,
          categoria: r.categoria,
          tipo: r.tipoPago,
          valor: r.valor,
          fecha: new Date(r.fecha).toLocaleDateString(),
          descripcion: r.descripcion ?? "",
        }));

        setIngresos(uiIngresos);
        setGastos(uiGastos);
      } catch (e) {
        console.warn(e);
      }
    })();

    return () => {
      cancelado = true;
    };
  }, [view]);

  const handleEditarGasto = (gasto: GastoRecord) => {
    setGastoEditando(gasto);
    setGastoValor(formatoCOP.format(gasto.valor));
    setGastoCategoria(gasto.categoria);
    setGastoTipo(gasto.tipoPago);
    setGastoDescripcion(gasto.descripcion ?? "");
    setView("gasto");
  };

  const handleEditarIngreso = (ingreso: IngresoRecord) => {
    setIngresoEditando(ingreso);
    setIngresoValor(formatoCOP.format(ingreso.valor));
    setView("ingreso");
  };

  const handleValorChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    setValor: React.Dispatch<React.SetStateAction<string>>
  ) => {
    const rawValue = e.target.value.replace(/[^\d]/g, "");
    if (!rawValue) {
      setValor("");
      return;
    }
    const numberValue = parseInt(rawValue);
    const formatted = formatoCOP.format(numberValue);
    setValor(formatted);
  };

  // Convertir string formateado a número
  const parseValor = (valorFormateado: string) =>
    parseInt(valorFormateado.replace(/[^\d]/g, "")) || 0;

  // Gestion de gastos
  const handleSubmitGasto = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (gastoEditando) {
        // ACTUALIZAR
        await updateGasto(gastoEditando.id, {
          valor: parseValor(gastoValor),
          categoria: gastoCategoria as GastoInput["categoria"],
          tipoPago: gastoTipo as GastoInput["tipoPago"],
          descripcion: gastoDescripcion || undefined,
          fecha: new Date().toISOString(),
        });
        handleShowToast("¡Gasto editado exitosamente!");
      } else {
        // CREAR
        await createGasto({
          valor: parseValor(gastoValor),
          categoria: gastoCategoria as GastoInput["categoria"],
          tipoPago: gastoTipo as GastoInput["tipoPago"],
          descripcion: gastoDescripcion || undefined,
          fecha: new Date().toISOString(),
        });
        handleShowToast("¡Gasto creado exitosamente!");
      }
      setGastoEditando(null);
      setGastoValor("");
      setGastoCategoria("");
      setGastoTipo("");
      setGastoDescripcion("");
      setView("menu");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al guardar el gasto");
    }
  };

  // Gestion de ingresos
  const handleSubmitIngreso = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (ingresoEditando) {
        // ACTUALIZAR
        await updateIngreso(ingresoEditando.id, {
          valor: parseValor(ingresoValor),
          fecha: new Date().toISOString(),
        });
        handleShowToast("¡Ingreso editado exitosamente!");
      } else {
        // CREAR
        await createIngreso({
          valor: parseValor(ingresoValor),
          fecha: new Date().toISOString(),
        });
        handleShowToast("¡Ingreso creado exitosamente!");
      }

      setIngresoEditando(null);
      setIngresoValor("");
      setView("menu");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al guardar el ingreso");
    }
  };

  return (
    <Container className="py-5">
      {/* Título con logout */}
      <div className="d-flex align-items-center justify-content-between mb-4">
        {view !== "historial" && (
          <Button
            variant="outline-danger"
            onClick={() => setShowConfirmLogout(true)}
          >
            Cerrar sesión
          </Button>
        )}
        <h2 className="text-center fw-bold text-primary flex-grow-1 mb-0">
          App de gastos ZENTRY
        </h2>
        <div style={{ width: "120px" }} />
      </div>

      {/* MENÚ PRINCIPAL */}
      {view === "menu" && (
        <Row className="g-4 justify-content-center">
          <Col md={4}>
            <Card
              className="text-center shadow-sm border-0 rounded-4"
              style={{ cursor: "pointer" }}
              onClick={() => setView("gasto")}
            >
              <Card.Body>
                <Card.Title className="text-danger fw-semibold">
                  Registrar Gasto
                </Card.Title>
                <Card.Text>Agrega un nuevo gasto al historial</Card.Text>
                <Button variant="danger">Abrir</Button>
              </Card.Body>
            </Card>
          </Col>

          <Col md={4}>
            <Card
              className="text-center shadow-sm border-0 rounded-4"
              style={{ cursor: "pointer" }}
              onClick={() => setView("ingreso")}
            >
              <Card.Body>
                <Card.Title className="text-success fw-semibold">
                  Registrar Ingreso
                </Card.Title>
                <Card.Text>Agrega un nuevo ingreso</Card.Text>
                <Button variant="success">Abrir</Button>
              </Card.Body>
            </Card>
          </Col>

          <Col md={4}>
            <Card
              className="text-center shadow-sm border-0 rounded-4"
              style={{ cursor: "pointer" }}
              onClick={() => setView("historial")}
            >
              <Card.Body>
                <Card.Title className="text-info fw-semibold">
                  Ver Historial
                </Card.Title>
                <Card.Text>Consulta tus registros</Card.Text>
                <Button variant="info">Abrir</Button>
              </Card.Body>
            </Card>
          </Col>

          <Col md={4}>
            <Card
              className="text-center shadow-sm border-0 rounded-4"
              style={{ cursor: "pointer" }}
              onClick={() => setView("misRegistros")}
            >
              <Card.Body>
                <Card.Title className="text-warning fw-semibold">
                  Mis registros
                </Card.Title>
                <Card.Text>Ver y administrar tus gastos e ingresos</Card.Text>
                <Button variant="warning">Abrir</Button>
              </Card.Body>
            </Card>
          </Col>

          <Col md={4}>
            <Card
              className="text-center shadow-sm border-0 rounded-4"
              style={{ cursor: "pointer" }}
              onClick={() => navigate("/dashboard")}
            >
              <Card.Body>
                <Card.Title className="fw-semibold">Ver análisis</Card.Title>
                <Card.Text>
                  Visualiza gráficas y estadísticas de tus finanzas
                </Card.Text>
                <Button>Ir al dashboard</Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* HISTORIAL */}
      {view === "historial" && (
        <div className="mt-5">
          <Historial
            gastos={gastos}
            ingresos={ingresos}
            formatoCOP={formatoCOP}
          />
          <div className="text-center mt-4">
            <Button variant="secondary" onClick={() => setView("menu")}>
              Volver al menú
            </Button>
          </div>
        </div>
      )}

      {/* MIS REGISTROS */}
      {view === "misRegistros" && (
        <Registros
          formatoCOP={formatoCOP}
          onEditarGasto={handleEditarGasto}
          onEditarIngreso={handleEditarIngreso}
          onBack={() => setView("menu")}
        />
      )}

      {/* MODAL GASTO */}
      <Modal
        show={view === "gasto"}
        onHide={() => setView("menu")}
        centered
        backdropClassName="bg-opacity-25"
      >
        <Modal.Header closeButton className="border-0">
          <Modal.Title className="text-danger fw-semibold">
            Registrar Gasto
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmitGasto}>
            <Form.Group className="mb-3">
              <Form.Label>Valor (COP)</Form.Label>
              <Form.Control
                type="text"
                inputMode="numeric"
                value={gastoValor}
                onChange={(e) => handleValorChange(e, setGastoValor)}
                placeholder="$0"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Categoría</Form.Label>
              <Form.Select
                value={gastoCategoria}
                onChange={(e) => setGastoCategoria(e.target.value)}
                required
              >
                <option value="">Seleccionar...</option>
                <option value="Comida">Comida</option>
                <option value="Transporte">Transporte</option>
                <option value="Servicios">Servicios</option>
                <option value="Ropa">Ropa</option>
                <option value="Educacion">Educación</option>
                <option value="Salud">Salud</option>
                <option value="Otros">Otros</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Tipo de pago</Form.Label>
              <Form.Select
                value={gastoTipo}
                onChange={(e) => setGastoTipo(e.target.value)}
                required
              >
                <option value="">Seleccionar...</option>
                <option>Efectivo</option>
                <option>Tarjeta</option>
                <option>Transferencia</option>
                <option>Otro</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Descripción</Form.Label>
              <Form.Control
                type="text"
                value={gastoDescripcion}
                onChange={(e) => setGastoDescripcion(e.target.value)}
                placeholder="Ingrese una descripción"
                required
              />
            </Form.Group>

            <div className="d-flex justify-content-between">
              <Button
                variant="outline-secondary"
                onClick={() => setView("menu")}
              >
                Cancelar
              </Button>
              <Button type="submit" variant="danger">
                Guardar
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* MODAL INGRESO */}
      <Modal
        show={view === "ingreso"}
        onHide={() => setView("menu")}
        centered
        backdropClassName="bg-opacity-25"
      >
        <Modal.Header closeButton className="border-0">
          <Modal.Title className="text-success fw-semibold">
            Registrar Ingreso
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmitIngreso}>
            <Form.Group className="mb-3">
              <Form.Label>Valor (COP)</Form.Label>
              <Form.Control
                type="text"
                inputMode="numeric"
                value={ingresoValor}
                onChange={(e) => handleValorChange(e, setIngresoValor)}
                placeholder="$0"
                required
              />
            </Form.Group>

            <div className="d-flex justify-content-between">
              <Button
                variant="outline-secondary"
                onClick={() => setView("menu")}
              >
                Cancelar
              </Button>
              <Button type="submit" variant="success">
                Guardar
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* MODAL CONFIRMACIÓN LOGOUT */}
      <Modal
        show={showConfirmLogout}
        onHide={() => setShowConfirmLogout(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Confirmar cierre de sesión</Modal.Title>
        </Modal.Header>
        <Modal.Body>¿Estás seguro de que deseas cerrar la sesión?</Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowConfirmLogout(false)}
          >
            Cancelar
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              setShowConfirmLogout(false);
              logout();
              navigate("/", { replace: true });
            }}
          >
            Cerrar sesión
          </Button>
        </Modal.Footer>
      </Modal>

      {/* TOAST */}
      <ToastContainer position="top-end" className="p-3">
        <Toast
          onClose={() => setShowToast(false)}
          show={showToast}
          bg="success"
          delay={3000}
          autohide
        >
          <Toast.Header>
            <strong className="me-auto">Éxito</strong>
          </Toast.Header>
          <Toast.Body className="text-white">{toastMessage}</Toast.Body>
        </Toast>
      </ToastContainer>
    </Container>
  );
};

export default Index;
