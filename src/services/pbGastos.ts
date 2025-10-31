export type GastoInput = {
  valor: number;
  categoria:
    | "Comida"
    | "Transporte"
    | "Servicios"
    | "Ropa"
    | "Educacion"
    | "Salud"
    | "Otros";
  tipoPago: "Efectivo" | "Tarjeta" | "Transferencia" | "Otro";
  descripcion?: string;
  fecha: string;
};

export type GastoRecord = {
  id: string;
  user: string;
  valor: number;
  categoria: string;
  tipoPago: string;
  descripcion?: string;
  fecha: string;
  created: string;
  updated: string;
};

function getAPIBase(): string {
  const v = import.meta.env.VITE_API_BASE as string | undefined;
  if (!v) throw new Error("Falta VITE_API_BASE en .env.local");
  return v.replace(/\/+$/, "");
}

function getAuth() {
  const token = localStorage.getItem("pb_token");
  const userRaw = localStorage.getItem("pb_user");
  if (!token || !userRaw) throw new Error("No hay sesión activa");
  let userId = "";
  try {
    userId = JSON.parse(userRaw)?.id ?? "";
  } catch {}
  if (!userId) throw new Error("Usuario inválido en sesión");
  return { token, userId };
}

async function handleJSON(res: Response) {
  if (!res.ok) {
    let msg = `Error ${res.status}`;
    try {
      const j = await res.json();
      if (j?.message) msg = j.message;
    } catch {}
    throw new Error(msg);
  }
  return (await res.json()) as any;
}

export async function createGasto(input: GastoInput): Promise<GastoRecord> {
  const { token, userId } = getAuth();
  const API = getAPIBase();
  const res = await fetch(`${API}/api/collections/gastos/records`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ ...input, user: userId }),
  });
  return await handleJSON(res);
}

export async function listGastos(): Promise<GastoRecord[]> {
  const { token, userId } = getAuth();
  const API = getAPIBase();
  const url =
    `${API}/api/collections/gastos/records` +
    `?filter=(user="${encodeURIComponent(userId)}")&sort=-fecha`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await handleJSON(res);
  return Array.isArray(data?.items) ? (data.items as GastoRecord[]) : [];
}

export async function deleteGasto(id: string): Promise<void> {
  const { token } = getAuth();
  const API = getAPIBase();
  const res = await fetch(`${API}/api/collections/gastos/records/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  await handleJSON(res);
}
