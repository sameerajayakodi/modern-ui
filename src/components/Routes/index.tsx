import { useNavigate, useRoutes } from "react-router-dom";

import UnauthorizedRoutes from "./UnauthorizedRoutes";

import { useDispatch } from "react-redux";
import { getLogout } from "../../redux/actions/actions";

import AuthorizedRoutes from "./AutherizedRoutes";
import { useEffect } from "react";
import { usePermissionContext } from "../../App";

// ==============================|| ROUTING RENDER ||============================== //

export default function ThemeRoutes() {
  const { permission, token } = usePermissionContext();

  return useRoutes(permission && token ? AuthorizedRoutes(permission) || UnauthorizedRoutes(token) : UnauthorizedRoutes(token));
}

export function Logout() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getLogout());
  }, [navigate]);

  return <div>Logging out...</div>;
}
