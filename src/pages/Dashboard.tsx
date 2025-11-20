import React, { useEffect, useState } from "react";
import { Container, Card } from "react-bootstrap";
import { listIngresos } from "../services/pbIngresos";

interface IngresoChartPoint {
  fecha: string;
  valor: number;
}

// Imports de Recharts
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const Dashboard: React.FC = () => {
  const [dataIngresos, setDataIngresos] = useState<IngresoChartPoint[]>([]);
  const [loadingIngresos, setLoadingIngresos] = useState(true);
  const [errorIngresos, setErrorIngresos] = useState<string | null>(null);

  const formatoCOP = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
  });

  useEffect(() => {
    let cancelado = false;

    (async () => {
      try {
        setLoadingIngresos(true);
        setErrorIngresos(null);

        const pbIngresos = await listIngresos();

        if (cancelado) return;

        const puntos: IngresoChartPoint[] = pbIngresos
          .map((ing: any) => ({
            fecha: new Date(ing.fecha).toLocaleDateString("es-CO"),
            valor: ing.valor, // eje Y
          }))
          .sort((a, b) => {
            const [diaA, mesA, anoA] = a.fecha.split("/").map(Number);
            const [diaB, mesB, anoB] = b.fecha.split("/").map(Number);
            const dateA = new Date(anoA, mesA - 1, diaA).getTime();
            const dateB = new Date(anoB, mesB - 1, diaB).getTime();
            return dateA - dateB;
          });

        setDataIngresos(puntos);
      } catch (err: any) {
        console.error(err);
        setErrorIngresos("Error al cargar los ingresos para la gráfica");
      } finally {
        if (!cancelado) setLoadingIngresos(false);
      }
    })();

    return () => {
      cancelado = true;
    };
  }, []);

  return (
    <Container className="py-4">
      {/* Título principal */}
      <h2 className="text-center fw-bold mb-3">Dashboard de análisis ZENTRY</h2>
      <p className="text-center text-muted mb-4">
        Visualiza la evolución de tus ingresos y gastos registrados en la app.
      </p>

      {/* Card: Gráfica de ingresos */}
      <Card className="mb-4 shadow-sm border-0 rounded-4">
        <Card.Body>
          <Card.Title className="fw-semibold mb-2">
            Evolución de ingresos
          </Card.Title>
          <Card.Text className="text-muted mb-3">
            Gráfica con los ingresos que has registrado a lo largo del tiempo.
          </Card.Text>

          <div style={{ width: "100%", height: 320 }}>
            {loadingIngresos && (
              <div className="d-flex justify-content-center align-items-center h-100">
                <span className="text-muted">Cargando ingresos...</span>
              </div>
            )}

            {errorIngresos && !loadingIngresos && (
              <div className="d-flex justify-content-center align-items-center h-100">
                <span className="text-danger">{errorIngresos}</span>
              </div>
            )}

            {!loadingIngresos &&
              !errorIngresos &&
              dataIngresos.length === 0 && (
                <div className="d-flex justify-content-center align-items-center h-100">
                  <span className="text-muted">
                    Aún no tienes ingresos registrados para mostrar.
                  </span>
                </div>
              )}

            {!loadingIngresos && !errorIngresos && dataIngresos.length > 0 && (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={dataIngresos}
                  margin={{ top: 10, right: 30, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="fecha" />
                  <YAxis />
                  <Tooltip
                    formatter={(value: any) => formatoCOP.format(value)}
                    labelFormatter={(label) => `Fecha: ${label}`}
                  />
                  <Line
                    type="monotone"
                    dataKey="valor"
                    stroke="#8884d8"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card.Body>
      </Card>

      {/* Card: Gráfica de gastos (placeholder por ahora) */}
      <Card className="shadow-sm border-0 rounded-4">
        <Card.Body>
          <Card.Title className="fw-semibold mb-2">
            Resumen de gastos
          </Card.Title>
          <Card.Text className="text-muted mb-3">
            En esta sección luego podrás visualizar tus gastos por categoría y
            por periodo.
          </Card.Text>

          <div
            style={{
              width: "100%",
              height: 220,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "12px",
              backgroundColor: "#f8f9fa",
              border: "1px dashed #ced4da",
            }}
          >
            <span className="text-muted">
              (Próximamente: gráficas de gastos)
            </span>
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Dashboard;
