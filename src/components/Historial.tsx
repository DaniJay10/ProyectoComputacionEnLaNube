import React from "react";
import { Table, Card } from "react-bootstrap";

export interface Gasto {
  id: number;
  categoria: string;
  tipo: string;
  valor: number;
  fecha: string;
  descripcion: string;
}

export interface Ingreso {
  id: number;
  valor: number;
  fecha: string;
}

interface Props {
  gastos: Gasto[];
  ingresos: Ingreso[];
  formatoCOP: Intl.NumberFormat;
}

const Historial: React.FC<Props> = ({ gastos, ingresos, formatoCOP }) => {
  const totalGastos = gastos.reduce((acc, g) => acc + g.valor, 0);
  const totalIngresos = ingresos.reduce((acc, i) => acc + i.valor, 0);
  const balance = totalIngresos - totalGastos;

  return (
    <Card className="shadow-sm border-0 rounded-4">
      <Card.Body>
        <h4 className="fw-bold text-center mb-4 text-primary">Historial</h4>

        <h5 className="text-danger">Gastos</h5>
        <Table striped bordered hover responsive size="sm">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Categoría</th>
              <th>Tipo</th>
              <th>Descripción</th>
              <th>Valor</th>
            </tr>
          </thead>
          <tbody>
            {gastos.map((g) => (
              <tr key={g.id}>
                <td>{g.fecha}</td>
                <td>{g.categoria}</td>
                <td>{g.tipo}</td>
                <td>{g.descripcion}</td>
                <td>{formatoCOP.format(g.valor)}</td>
              </tr>
            ))}
          </tbody>
        </Table>

        <h5 className="text-success mt-4">Ingresos</h5>
        <Table striped bordered hover responsive size="sm">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Valor</th>
            </tr>
          </thead>
          <tbody>
            {ingresos.map((i) => (
              <tr key={i.id}>
                <td>{i.fecha}</td>
                <td>{formatoCOP.format(i.valor)}</td>
              </tr>
            ))}
          </tbody>
        </Table>

        <div className="mt-4 text-center">
          <h5>Total Ingresos: {formatoCOP.format(totalIngresos)}</h5>
          <h5>Total Gastos: {formatoCOP.format(totalGastos)}</h5>
          <h4
            className={`fw-bold mt-3 ${
              balance >= 0 ? "text-success" : "text-danger"
            }`}
          >
            Balance: {formatoCOP.format(balance)}
          </h4>
        </div>
      </Card.Body>
    </Card>
  );
};

export default Historial;
