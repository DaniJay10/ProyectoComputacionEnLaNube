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

function getAuth(): { token: string; userId: string } {
  const token = localStorage.getItem("pb_token");
  const userRaw = localStorage.getItem("pb_user");
  if (!token || !userRaw) throw new Error("No hay sesión activa");

  let userId = "";
  try {
    userId = JSON.parse(userRaw)?.id ?? "";
  } catch (error) {
    console.error("Error parseando pb_user desde localStorage:", error);
  }

  if (!userId) throw new Error("Usuario inválido en sesión");
  return { token, userId };
}

async function handleJSON(res: Response): Promise<unknown> {
  if (!res.ok) {
    let msg = `Error ${res.status}`;
    try {
      const j = (await res.json()) as { message?: string };
      if (j.message) msg = j.message;
    } catch (error) {
      console.error("Error parseando JSON en handleJSON:", error);
    }
    throw new Error(msg);
  }

  return await res.json();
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

  const data = (await handleJSON(res)) as GastoRecord;
  return data;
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

  const data = (await handleJSON(res)) as { items?: GastoRecord[] };
  return Array.isArray(data.items) ? data.items : [];
}

export async function deleteGasto(id: string): Promise<void> {
  const { token } = getAuth();
  const API = getAPIBase();

  const res = await fetch(`${API}/api/collections/gastos/records/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    let msg = `Error ${res.status}`;
    try {
      const j = (await res.json()) as { message?: string };
      if (j.message) msg = j.message;
    } catch (error) {
      console.error("Error parseando JSON en deleteGasto:", error);
    }
    throw new Error(msg);
  }
}

export async function updateGasto(
  id: string,
  input: GastoInput
): Promise<GastoRecord> {
  const { token } = getAuth();
  const API = getAPIBase();

  const res = await fetch(`${API}/api/collections/gastos/records/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
  });

  const data = (await handleJSON(res)) as GastoRecord;
  return data;
}
