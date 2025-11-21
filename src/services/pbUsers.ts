export type RegisterInput = {
  email: string;
  password: string;
  passwordConfirm: string;
  username?: string;
};

export type UserRecord = {
  id: string;
  email: string;
  username?: string;
  verified?: boolean;
  created: string;
  updated: string;
};

function getAPIBase(): string {
  const v = import.meta.env.VITE_API_BASE as string | undefined;
  if (!v) throw new Error("Falta VITE_API_BASE en .env.local");
  return v.replace(/\/+$/, "");
}

async function handleJSON(res: Response): Promise<unknown> {
  if (!res.ok) {
    let msg = `Error ${res.status}`;
    try {
      const j = (await res.json()) as { message?: string };
      if (j.message) msg = j.message;
    } catch (error) {
      console.error("Error parseando JSON en handleJSON (users):", error);
    }
    throw new Error(msg);
  }

  return await res.json();
}

export async function registerUser(input: RegisterInput): Promise<UserRecord> {
  const API = getAPIBase();
  const res = await fetch(`${API}/api/collections/users/records`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  const data = (await handleJSON(res)) as UserRecord;
  return data;
}
