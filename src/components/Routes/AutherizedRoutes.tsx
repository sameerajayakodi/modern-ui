import { lazy } from "react";
import { Navigate } from "react-router-dom";
import { Logout } from ".";
import MainLayout from "../MainLayout";
import Loadable from "./RouteLoad/Loadable";

import { hasPermission } from "../../utils/utils";
import EmptyLayout from "../MinimalLayout/empty-layout";
import CreateQuestionnaire from "../Questionnaire/CreateQuestionnaires";

const TemplateMessage = Loadable(
  lazy(() => import("../Configurations/MessageConfigurations"))
);
const Users = Loadable(lazy(() => import("../UserManagement/Users/index")));
const Roles = Loadable(lazy(() => import("../UserManagement/Roles/index")));
const LocationTracker = Loadable(
  lazy(() => import("../LocationManagement/LocationTracker/index"))
);
const MessageHistory = Loadable(
  lazy(() => import("../LocationManagement/Messaging/index"))
);
const LocationList = Loadable(
  lazy(() => import("../LocationManagement/Messaging/LocationList"))
);
const UnauthorizedAccess = Loadable(
  lazy(() => import("../../utils/ui-components/UnauthorizedAccess"))
);
const DashBoard = Loadable(
  lazy(() => import("../Dashboard/AdminDashboard/index"))
);
const ViewReports = Loadable(lazy(() => import("../Reports/view-reports")));
const SurveyMain = Loadable(lazy(() => import("../Questionnaire/SurveyMain")));
const QuizTemplate = Loadable(
  lazy(() => import("../Questionnaire/QuizTemplate/QuizTemplate"))
);
const FinalView = Loadable(lazy(() => import("../Questionnaire/Final")));

function AuthorizedRoutes(permission: string) {
  const protectedRoutes = [
    hasPermission(permission, [1]) && {
      path: "dashboard",
      element: <DashBoard />,
    },
    hasPermission(permission, [1]) && {
      path: "reports/home",
      element: <ViewReports />,
    },
    hasPermission(permission, [1]) && {
      path: "questionnaires/create-new",
      element: <CreateQuestionnaire />,
    },
    hasPermission(permission, [1]) && {
      path: "questionnaires/template",
      element: <QuizTemplate />,
    },
    hasPermission(permission, [1]) && {
      path: "location-tracker",
      element: <LocationTracker />,
    },
    hasPermission(permission, [3]) && {
      path: "location-list",
      element: <LocationList />,
    },
    hasPermission(permission, [3]) && {
      path: "message-history",
      element: <MessageHistory />,
    },
    hasPermission(permission, [5, 6]) && {
      path: "users",
      element: <Users />,
    },
    hasPermission(permission, [7, 8]) && {
      path: "roles",
      element: <Roles />,
    },
    hasPermission(permission, [2]) && {
      path: "config/template-message",
      element: <TemplateMessage />,
    },
  ].filter(Boolean); // Remove any `false` entries

  // Get the first allowed route's path
  const defaultPath =
    protectedRoutes.length > 0 ? protectedRoutes[0].path : "unauthorized";

  return [
    {
      path: "/",
      element: <Navigate to={`/${defaultPath}`} />,
    },
    {
      path: "/",
      element: <MainLayout />,
      children: protectedRoutes,
    },
    {
      path: "/public",
      element: <EmptyLayout />,
      children: [
        {
          path: "",
          element: <FinalView />,
        },
      ],
    },
    {
      path: "unauthorized",
      element: <UnauthorizedAccess />,
    },
    {
      path: "verify-mobile",
      element: <Navigate to={`/${defaultPath}`} />,
    },
    {
      path: "logout",
      element: <Logout />,
    },
    {
      path: "*",
      element: <Navigate to="/unauthorized" />,
    },
  ];
}
export default AuthorizedRoutes;
