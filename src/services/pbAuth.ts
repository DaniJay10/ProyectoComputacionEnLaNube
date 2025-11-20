export type PBAuthResponse = {
  token: string;
  record: unknown;
};

export async function login(
  identity: string,
  password: string
): Promise<PBAuthResponse> {
  const API_BASE = import.meta.env.VITE_API_BASE as string;

  const res = await fetch(
    `${API_BASE}/api/collections/users/auth-with-password`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identity, password }),
    }
  );

  if (!res.ok) {
    let msg = `Login failed (${res.status})`;
    try {
      const err = await res.json();
      if (err && typeof err === "object" && "message" in err) {
        const anyErr = err as { message?: string };
        if (anyErr.message) msg = anyErr.message;
      }
    } catch (error) {
      console.error("Error Al iniciar sesion:", error);
    }
    throw new Error(msg);
  }

  const data = (await res.json()) as PBAuthResponse;
  localStorage.setItem("pb_token", data.token);
  localStorage.setItem("pb_user", JSON.stringify(data.record));
  return data;
}
