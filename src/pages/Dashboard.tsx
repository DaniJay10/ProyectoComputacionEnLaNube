import React, { useEffect, useState } from "react";
import { Container, Card } from "react-bootstrap";
import { listIngresos } from "../services/pbIngresos";
import { listGastos } from "../services/pbGastos";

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
    // ----- ingresos -----
    const [dataIngresos, setDataIngresos] = useState<IngresoChartPoint[]>([]);
    const [loadingIngresos, setLoadingIngresos] = useState(true);
    const [errorIngresos, setErrorIngresos] = useState<string | null>(null);

    // ----- gastos -----
    const [dataGastos, setDataGastos] = useState<IngresoChartPoint[]>([]);
    const [loadingGastos, setLoadingGastos] = useState(true);
    const [errorGastos, setErrorGastos] = useState<string | null>(null);

    const formatoCOP = new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        minimumFractionDigits: 0,
    });

    // -------- carga de ingresos ---------------
    useEffect(() => {
        let cancelado = false;

        (async () => {
            try {
                setLoadingIngresos(true);
                setErrorIngresos(null);

                const pbIngresos = await listIngresos();

                if (cancelado) return;

                const puntos: IngresoChartPoint[] = pbIngresos
                    .map((ing) => ({
                        fecha: new Date(ing.fecha).toLocaleDateString("es-CO"),
                        valor: ing.valor,
                    }))
                    .sort((a, b) => {
                        const [diaA, mesA, anoA] = a.fecha.split("/").map(Number);
                        const [diaB, mesB, anoB] = b.fecha.split("/").map(Number);
                        const dateA = new Date(anoA, mesA - 1, diaA).getTime();
                        const dateB = new Date(anoB, mesB - 1, diaB).getTime();
                        return dateA - dateB;
                    });

                setDataIngresos(puntos);
            } catch (err) {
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

    // -----carga de gastos -----
    useEffect(() => {
        let cancelado = false;

        (async () => {
            try {
                setLoadingGastos(true);
                setErrorGastos(null);

                const pbGastos = await listGastos();

                if (cancelado) return;

                const puntos: IngresoChartPoint[] = pbGastos
                    .map((gas) => ({
                        fecha: new Date(gas.fecha).toLocaleDateString("es-CO"),
                        valor: gas.valor,
                    }))
                    .sort((a, b) => {
                        const [diaA, mesA, anoA] = a.fecha.split("/").map(Number);
                        const [diaB, mesB, anoB] = b.fecha.split("/").map(Number);
                        const dateA = new Date(anoA, mesA - 1, diaA).getTime();
                        const dateB = new Date(anoB, mesB - 1, diaB).getTime();
                        return dateA - dateB;
                    });

                setDataGastos(puntos);
            } catch (err) {
                console.error(err);
                setErrorGastos("Error al cargar los gastos para la gráfica");
            } finally {
                if (!cancelado) setLoadingGastos(false);
            }
        })();

        return () => {
            cancelado = true;
        };
    }, []);

    return (
        <Container className="py-4">
            {/* grafica de zentry */}
            <h2 className="text-center fw-bold mb-3">Dashboard de análisis ZENTRY</h2>
            <p className="text-center text-muted mb-4">
                Visualiza la evolución de tus ingresos y gastos registrados en la app.
            </p>

            {/*Grafico de ingresos */}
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
                                        formatter={(value: number) => formatoCOP.format(value)}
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

            {/* ----------- GRÁFICA DE GASTOS ----------- */}
            <Card className="shadow-sm border-0 rounded-4">
                <Card.Body>
                    <Card.Title className="fw-semibold mb-2">
                        Resumen de gastos
                    </Card.Title>
                    <Card.Text className="text-muted mb-3">
                        Gráfica con los gastos que has registrado a lo largo del tiempo.
                    </Card.Text>

                    <div style={{ width: "100%", height: 300 }}>
                        {loadingGastos && (
                            <div className="d-flex justify-content-center align-items-center h-100">
                                <span className="text-muted">Cargando gastos...</span>
                            </div>
                        )}

                        {errorGastos && !loadingGastos && (
                            <div className="d-flex justify-content-center align-items-center h-100">
                                <span className="text-danger">{errorGastos}</span>
                            </div>
                        )}

                        {!loadingGastos &&
                            !errorGastos &&
                            dataGastos.length === 0 && (
                                <div className="d-flex justify-content-center align-items-center h-100">
                                    <span className="text-muted">
                                        Aún no tienes gastos registrados para mostrar.
                                    </span>
                                </div>
                            )}

                        {!loadingGastos && !errorGastos && dataGastos.length > 0 && (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart
                                    data={dataGastos}
                                    margin={{ top: 10, right: 30, left: 0, bottom: 5 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="fecha" />
                                    <YAxis />
                                    <Tooltip
                                        formatter={(value: number) =>
                                            formatoCOP.format(value)
                                        }
                                        labelFormatter={(label) => `Fecha: ${label}`}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="valor"
                                        stroke="#ff6b6b"
                                        strokeWidth={2}
                                        dot={{ r: 3 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default Dashboard;
