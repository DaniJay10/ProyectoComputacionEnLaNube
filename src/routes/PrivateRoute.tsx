import { Navigate, Outlet, useLocation } from "react-router-dom";
import { isLoggedIn } from "../Auth";

export default function PrivateRoute() {
  const authed = isLoggedIn();
  const location = useLocation();

  return authed ? (
    <Outlet />
  ) : (
    <Navigate to="/login" replace state={{ from: location }} />
  );
}
