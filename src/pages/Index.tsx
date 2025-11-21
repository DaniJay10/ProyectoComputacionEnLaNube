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
import { 
  createGasto, 
  listGastos, 
  deleteGasto,
  updateGasto, 
  type GastoRecord, 
  type GastoInput
} from "../services/pbGastos";

import { 
  createIngreso, 
  listIngresos, 
  deleteIngreso, 
  updateIngreso,
  type IngresoRecord 
} from "../services/pbIngresos";
import { useEffect } from "react";
import { logout } from "../Auth";
import { Toast, ToastContainer } from "react-bootstrap";



const Index: React.FC = () => {
  const navigate = useNavigate();

  const [gastos, setGastos] = useState<Gasto[]>([]);

  const [ingresos, setIngresos] = useState<Ingreso[]>([]);

const [misGastos, setMisGastos] = useState<GastoRecord[]>([]);
const [misIngresos, setMisIngresos] = useState<IngresoRecord[]>([]);

// Toast
const [showToast, setShowToast] = useState(false);
const [toastMessage, setToastMessage] = useState("");


const handleShowToast = (message: string) => {
  setToastMessage(message);
  setShowToast(true);

  setTimeout(() => {
    setShowToast(false);
  }, 3000); // se oculta automáticamente en 3 segundos
};
// ESTADOS PARA EDICIÓN
const [gastoEditando, setGastoEditando] = useState<GastoRecord | null>(null);
const [ingresoEditando, setIngresoEditando] = useState<IngresoRecord | null>(null);

  const [view, setView] = useState<"menu" | "gasto" | "ingreso" | "historial" | "misRegistros">(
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
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [deleteItem, setDeleteItem] = useState<{ id: string; type: "gasto" | "ingreso" } | null>(null);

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
      const [pbIngresos, pbGastos] = await Promise.all([listIngresos(), listGastos()]);
      if (cancelado) return;

      const uiIngresos: Ingreso[] = pbIngresos.map((r, i) => ({
        id: i, // o parseInt(r.id) si quieres número único
        valor: r.valor,
        fecha: new Date(r.fecha).toLocaleDateString(),
      }));

      const uiGastos: Gasto[] = pbGastos.map((r, i) => ({
        id: i, // o parseInt(r.id)
        categoria: r.categoria,
        tipo: r.tipoPago, // renombrar de tipoPago a tipo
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

  useEffect(() => {
  if (view !== "misRegistros") return;

  let cancelado = false;
  (async () => {
    try {
      const [pbIngresos, pbGastos] = await Promise.all([listIngresos(), listGastos()]);
      if (cancelado) return;

      // Asignar los registros completos
      setMisIngresos(pbIngresos); 
      setMisGastos(pbGastos);     
    } catch (e) {
      console.warn(e);
    }
  })();

  return () => {
    cancelado = true;
  };
}, [view]);


  // Editar gasto
  const handleEditarGasto = (gasto: GastoRecord) => {
  setGastoEditando(gasto);
  setGastoValor(formatoCOP.format(gasto.valor));
  setGastoCategoria(gasto.categoria);
  setGastoTipo(gasto.tipoPago);
  setGastoDescripcion(gasto.descripcion ?? "");
  setView("gasto");
};

  // Editar ingreso
  const handleEditarIngreso = (ingreso: IngresoRecord) => {
  setIngresoEditando(ingreso);
  setIngresoValor(formatoCOP.format(ingreso.valor));
  setView("ingreso");
};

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

    // Limpiar formulario
    setGastoEditando(null);
    setGastoValor("");
    setGastoCategoria("");
    setGastoTipo("");
    setGastoDescripcion("");

    // Refrescar lista
    const pbItems = await listGastos();
    const uiItems = pbItems.map((r) => ({
      ...r,
      id: r.id 
    }));
    setMisGastos(uiItems);

    setView("menu");
  } catch (err) {
    alert(err instanceof Error ? err.message : "Error al guardar el gasto");
  }
};

  // Guardar ingreso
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

    // Limpiar formulario
    setIngresoEditando(null);
    setIngresoValor("");

    // Refrescar lista
    const pbItems = await listIngresos();
    const uiItems = pbItems.map((r) => ({
      ...r,
    }));
    setMisIngresos(uiItems);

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
  <div className="mt-5">
    <h3>Mis Gastos</h3>
    {misGastos.length === 0 ? (
      <p>No tienes gastos registrados</p>
    ) : (
      misGastos.map((gasto) => (
        <Card key={gasto.id} className="mb-2">
          <Card.Body>
            <p><strong>Categoría:</strong> {gasto.categoria}</p>
            <p><strong>Tipo de pago:</strong> {gasto.tipoPago}</p>
            <p><strong>Valor:</strong> {formatoCOP.format(gasto.valor)}</p>
            <p><strong>Descripción:</strong> {gasto.descripcion}</p>
            <div className="d-flex gap-2 mt-2">
              <Button 
                variant="outline-primary" 
                size="sm"
                onClick={() => handleEditarGasto(gasto)}
              >
                Editar
              </Button>
              <Button 
                variant="outline-danger" 
                size="sm"
                onClick={() => {
                setDeleteItem({ id: gasto.id, type: "gasto" });
                setShowConfirmDelete(true);
              }}
            >
          Eliminar
          </Button>
            </div>
          </Card.Body>
        </Card>
      ))
    )}

    <h3 className="mt-4">Mis Ingresos</h3>
    {misIngresos.length === 0 ? (
      <p>No tienes ingresos registrados</p>
    ) : (
      misIngresos.map((ingreso) => (
        <Card key={ingreso.id} className="mb-2">
          <Card.Body>
            <p><strong>Valor:</strong> {formatoCOP.format(ingreso.valor)}</p>
            <p><strong>Fecha:</strong> {ingreso.fecha}</p>
            <div className="d-flex gap-2 mt-2">
              <Button 
                variant="outline-primary" 
                size="sm"
                onClick={() => handleEditarIngreso(ingreso)}
              >
                Editar
              </Button>
              <Button 
              variant="outline-danger" 
                size="sm"
                onClick={() => {
                setDeleteItem({ id: ingreso.id, type: "ingreso" });
                setShowConfirmDelete(true);
              }}
            >
             Eliminar
            </Button>
            </div>
          </Card.Body>
        </Card>
      ))
    )}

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


      <Modal
  show={showConfirmDelete}
  onHide={() => setShowConfirmDelete(false)}
  centered
>
  <Modal.Header closeButton>
    <Modal.Title>Confirmar eliminación</Modal.Title>
  </Modal.Header>
  <Modal.Body>¿Estás seguro de que deseas eliminar este registro?</Modal.Body>
  <Modal.Footer>
    <Button variant="secondary" onClick={() => setShowConfirmDelete(false)}>
      Cancelar
    </Button>
    <Button
      variant="danger"
      onClick={async () => {
        if (!deleteItem) return;

        try {
          if (deleteItem.type === "gasto") {
            await deleteGasto(deleteItem.id);
            setMisGastos(misGastos.filter(g => g.id !== deleteItem.id));
          } else {
            await deleteIngreso(deleteItem.id);
            setMisIngresos(misIngresos.filter(i => i.id !== deleteItem.id));
          }
          setMensajeExito(`${deleteItem.type === "gasto" ? "Gasto" : "Ingreso"} eliminado`);
          setTimeout(() => setMensajeExito(""), 3000);
        } catch {
          alert("Error al eliminar el registro");
        } finally {
          setShowConfirmDelete(false);
          setDeleteItem(null);
        }
      }}
    >
      Eliminar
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
