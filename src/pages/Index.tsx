import React, { useState } from "react";
import {
  Button,
  Modal,
  Card,
  Container,
  Row,
  Col,
  Form,
  Alert,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import Historial, { type Gasto, type Ingreso } from "../components/Historial";
import { createGasto, listGastos } from "../services/pbGastos";
import { createIngreso, listIngresos } from "../services/pbIngresos";
import { useEffect } from "react";
import { logout } from "../Auth";

const Index: React.FC = () => {
  const navigate = useNavigate();

  const [gastos, setGastos] = useState<Gasto[]>([]);

  const [ingresos, setIngresos] = useState<Ingreso[]>([]);

  const [view, setView] = useState<"menu" | "gasto" | "ingreso" | "historial">(
    "menu"
  );

  // Campos de gasto
  const [gastoValor, setGastoValor] = useState("");
  const [gastoCategoria, setGastoCategoria] = useState("");
  const [gastoTipo, setGastoTipo] = useState("");
  const [gastoDescripcion, setGastoDescripcion] = useState("");

  // Campos de ingreso
  const [ingresoValor, setIngresoValor] = useState("");

  // Mensajes y modal logout
  const [mensajeExito, setMensajeExito] = useState("");
  const [showConfirmLogout, setShowConfirmLogout] = useState(false);

  const formatoCOP = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
  });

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

        const uiIngresos = pbIngresos.map((r, i) => ({
          id: i,
          valor: r.valor,
          fecha: new Date(r.fecha).toLocaleDateString(),
        })) as Ingreso[];

        const uiGastos = pbGastos.map((r, i) => ({
          id: i,
          categoria: r.categoria,
          tipo: r.tipoPago,
          valor: r.valor,
          fecha: new Date(r.fecha).toLocaleDateString(),
          descripcion: r.descripcion ?? "",
        })) as Gasto[];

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

  // Formatear valor mientras se escribe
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

  // Guardar gasto
  const handleSubmitGasto = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createGasto({
        valor: parseValor(gastoValor),
        categoria: gastoCategoria as
          | "Comida"
          | "Transporte"
          | "Servicios"
          | "Ropa"
          | "Educacion"
          | "Salud"
          | "Otros",

        tipoPago: (gastoTipo || "") as
          | "Efectivo"
          | "Tarjeta"
          | "Transferencia"
          | "Otro",
        descripcion: gastoDescripcion || undefined,
        fecha: new Date().toISOString(),
      });

      const pbItems = await listGastos();
      const uiItems = pbItems.map((r) => ({
        id: r.id as unknown as number,
        categoria: r.categoria,
        tipo: r.tipoPago,
        valor: r.valor,
        fecha: new Date(r.fecha).toLocaleDateString(),
        descripcion: r.descripcion ?? "",
      })) as unknown as Gasto[];

      setGastos(uiItems);
      setGastoCategoria("");
      setGastoTipo("");
      setGastoValor("");
      setGastoDescripcion("");
      setMensajeExito("Gasto guardado exitosamente");
      setTimeout(() => setMensajeExito(""), 3000);
      setView("menu");
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : "Error al guardar el gasto";

      setMensajeExito("");
      alert(msg);
    }
  };

  // Guardar ingreso
  const handleSubmitIngreso = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createIngreso({
        valor: parseValor(ingresoValor),
        fecha: new Date().toISOString(),
      });

      const pbItems = await listIngresos();
      const uiItems = pbItems.map((r) => ({
        id: r.id as unknown as number,
        valor: r.valor,
        fecha: new Date(r.fecha).toLocaleDateString(),
      })) as unknown as Ingreso[];

      setIngresos(uiItems);

      setIngresoValor("");
      setMensajeExito("Ingreso guardado exitosamente");
      setTimeout(() => setMensajeExito(""), 3000);
      setView("menu");
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : "Error al guardar el ingreso";

      alert(msg);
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

      {/* Mensaje de éxito */}
      {mensajeExito && (
        <Alert variant="success" className="text-center">
          {mensajeExito}
        </Alert>
      )}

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
    </Container>
  );
};

export default Index;
