import React, { useEffect, useState } from "react";
import { Card, Button, Alert, Modal } from "react-bootstrap";
import {
  listGastos,
  deleteGasto,
  type GastoRecord,
} from "../services/pbGastos";
import {
  listIngresos,
  deleteIngreso,
  type IngresoRecord,
} from "../services/pbIngresos";

type RegistrosProps = {
  formatoCOP: Intl.NumberFormat;
  onEditarGasto: (gasto: GastoRecord) => void;
  onEditarIngreso: (ingreso: IngresoRecord) => void;
  onBack: () => void;
};

const Registros: React.FC<RegistrosProps> = ({
  formatoCOP,
  onEditarGasto,
  onEditarIngreso,
  onBack,
}) => {
  const [misGastos, setMisGastos] = useState<GastoRecord[]>([]);
  const [misIngresos, setMisIngresos] = useState<IngresoRecord[]>([]);
  const [mensajeExito, setMensajeExito] = useState("");
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [deleteItem, setDeleteItem] = useState<{
    id: string;
    type: "gasto" | "ingreso";
  } | null>(null);

  // Cargar registros al montar el componente
  useEffect(() => {
    let cancelado = false;
    (async () => {
      try {
        const [pbIngresos, pbGastos] = await Promise.all([
          listIngresos(),
          listGastos(),
        ]);
        if (cancelado) return;
        setMisIngresos(pbIngresos);
        setMisGastos(pbGastos);
      } catch (e) {
        console.warn(e);
      }
    })();

    return () => {
      cancelado = true;
    };
  }, []);

  const handleConfirmDelete = async () => {
    if (!deleteItem) return;

    try {
      if (deleteItem.type === "gasto") {
        await deleteGasto(deleteItem.id);
        setMisGastos((prev) => prev.filter((g) => g.id !== deleteItem.id));
      } else {
        await deleteIngreso(deleteItem.id);
        setMisIngresos((prev) => prev.filter((i) => i.id !== deleteItem.id));
      }
      setMensajeExito(
        `${deleteItem.type === "gasto" ? "Gasto" : "Ingreso"} eliminado`
      );
      setTimeout(() => setMensajeExito(""), 3000);
    } catch {
      alert("Error al eliminar el registro");
    } finally {
      setShowConfirmDelete(false);
      setDeleteItem(null);
    }
  };

  return (
    <div className="mt-5">
      {mensajeExito && (
        <Alert variant="success" className="text-center">
          {mensajeExito}
        </Alert>
      )}

      <h3>Mis Gastos</h3>
      {misGastos.length === 0 ? (
        <p>No tienes gastos registrados</p>
      ) : (
        misGastos.map((gasto) => (
          <Card key={gasto.id} className="mb-2">
            <Card.Body>
              <p>
                <strong>Categoría:</strong> {gasto.categoria}
              </p>
              <p>
                <strong>Tipo de pago:</strong> {gasto.tipoPago}
              </p>
              <p>
                <strong>Valor:</strong> {formatoCOP.format(gasto.valor)}
              </p>
              <p>
                <strong>Descripción:</strong> {gasto.descripcion}
              </p>
              <div className="d-flex gap-2 mt-2">
                <Button
                  variant="outline-primary"
                  size="sm"
                  onClick={() => onEditarGasto(gasto)}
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
              <p>
                <strong>Valor:</strong> {formatoCOP.format(ingreso.valor)}
              </p>
              <p>
                <strong>Fecha:</strong> {ingreso.fecha}
              </p>
              <div className="d-flex gap-2 mt-2">
                <Button
                  variant="outline-primary"
                  size="sm"
                  onClick={() => onEditarIngreso(ingreso)}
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
        <Button variant="secondary" onClick={onBack}>
          Volver al menú
        </Button>
      </div>

      {/* MODAL CONFIRMACIÓN ELIMINAR */}
      <Modal
        show={showConfirmDelete}
        onHide={() => setShowConfirmDelete(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Confirmar eliminación</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          ¿Estás seguro de que deseas eliminar este registro?
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowConfirmDelete(false)}
          >
            Cancelar
          </Button>
          <Button variant="danger" onClick={handleConfirmDelete}>
            Eliminar
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Registros;
