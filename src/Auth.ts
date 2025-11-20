export function getPBToken(): string | null {
  return localStorage.getItem("pb_token");
}

export function isLoggedIn(): boolean {
  const token = getPBToken();
  if (!token) return false;
  try {
    const [, payloadB64] = token.split(".");
    const payloadJson = atob(payloadB64.replace(/-/g, "+").replace(/_/g, "/"));
    const payload = JSON.parse(payloadJson);
    return typeof payload.exp === "number" && Date.now() < payload.exp * 1000;
  } catch {
    return false;
  }
}

export function logout() {
  localStorage.removeItem("pb_token");
  localStorage.removeItem("pb_user");
  localStorage.removeItem("auth");
}
