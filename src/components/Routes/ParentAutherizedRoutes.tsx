import { Navigate } from "react-router-dom";
import MainLayout from "../MainLayout";
import Loadable from "./RouteLoad/Loadable";
import { lazy } from "react";
import { Logout } from ".";

// const ChannelConfigurations = Loadable(lazy(() => import("../Configurations/ChannelConfiguratins")));
// const OtherConfigurations = Loadable(lazy(() => import("../Configurations/OtherConfigurations")));
// const UserProfileManagement = Loadable(lazy(() => import("../CompanyManagement/UserProfileManagement")));
// const CompanyManagement = Loadable(lazy(() => import("../CompanyManagement/Company")));
// const CompanyView = Loadable(lazy(() => import("../CompanyManagement/CompanyUserManagement")));
const ClientDashboard = Loadable(lazy(() => import("../Dashboard/ClientDashboard")));
const UnauthorizedAccess = Loadable(lazy(() => import("../../utils/ui-components/UnauthorizedAccess")));

function ParentAuthorizedRoutes(role: number) {
  return [
    {
      path: "/",
      element: <MainLayout role={role} />,
      children: [
        {
          path: "/",
          element: <ClientDashboard access={"0100"} />, // access - CRUD
        },
        {
          path: "dashboard",
          element: <ClientDashboard access={"0100"} />, // access - CRUD
        },
      ],
    },
    {
      path: "unauthorized",
      element: <UnauthorizedAccess />,
    },
    {
      path: "",
      element: <Navigate to="/dashboard" />,
    },
    {
      path: "login",
      element: <Navigate to="/dashboard" />,
    },
    {
      path: "logout",
      element: <Logout />,
    },
    {
      path: "verify-login",
      element: <Navigate to="/dashboard" />,
    },
    {
      path: "*",
      element: <Navigate to="/unauthorized" />,
    },
  ];
}

export default ParentAuthorizedRoutes;
