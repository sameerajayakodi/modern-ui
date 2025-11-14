import { lazy } from "react";
import { Navigate } from "react-router-dom";
import { Logout } from ".";
import MainLayout from "../MainLayout";
import Loadable from "./RouteLoad/Loadable";

import EmptyLayout from "../MinimalLayout/empty-layout";
import CreateQuestionnaire from "../Questionnaire/First/CreateQuestionnaires";

const TemplateMessage = Loadable(lazy(() => import("../Configurations/MessageConfigurations")));
const Users = Loadable(lazy(() => import("../UserManagement/Users/index")));
const Roles = Loadable(lazy(() => import("../UserManagement/Roles/index")));
const LocationTracker = Loadable(lazy(() => import("../LocationManagement/LocationTracker/index")));
const MessageHistory = Loadable(lazy(() => import("../LocationManagement/Messaging/index")));
const LocationList = Loadable(lazy(() => import("../LocationManagement/Messaging/LocationList")));
const UnauthorizedAccess = Loadable(lazy(() => import("../../utils/ui-components/UnauthorizedAccess")));
const DashBoard = Loadable(lazy(() => import("../Dashboard/AdminDashboard/index")));
const ViewReports = Loadable(lazy(() => import("../Reports/view-reports")));
const QuestionnaireDetail = Loadable(lazy(() => import("../Reports/questionnaire-detail")));
const SurveyMain = Loadable(lazy(() => import("../Questionnaire/SurveyMain")));
const QuizTemplate = Loadable(lazy(() => import("../Questionnaire/QuizTemplate/QuizTemplate")));
const FinalView = Loadable(lazy(() => import("../Questionnaire/Final")));
const InitializeWeb = Loadable(lazy(() => import("../Questionnaire/InitializeWeb")));
const QuestionnaireBuilder = Loadable(lazy(() => import("../Questionnaire/Second/QuestionnaireBuilder")));
const QuestionnaireResponses = Loadable(lazy(() => import("../Reports/view-questionnaire-responses")));

function AuthorizedRoutes() {
  const protectedRoutes = [
    {
      path: "dashboard",
      element: <DashBoard />,
    },
    {
      path: "reports/home",
      element: <ViewReports />,
    },
    {
      path: "reports/questionnaire-detail",
      element: <QuestionnaireDetail />,
    },
    {
      path: "questionnaires/new-questionnaire",
      element: <CreateQuestionnaire />,
    },
    {
      path: "questionnaires/template",
      element: <QuizTemplate />,
    },
    {
      path: "questionnaires/new-questionnaire-second",
      element: <QuestionnaireBuilder />,
    },
    {
      path: "reports/questionnaire-responses",
      element: <QuestionnaireResponses />,
    },
    {
      path: "location-tracker",
      element: <LocationTracker />,
    },
    {
      path: "location-list",
      element: <LocationList />,
    },
    {
      path: "message-history",
      element: <MessageHistory />,
    },
    {
      path: "users",
      element: <Users />,
    },
    {
      path: "roles",
      element: <Roles />,
    },
    {
      path: "config/template-message",
      element: <TemplateMessage />,
    },
  ].filter(Boolean); // Remove any `false` entries

  // Get the first allowed route's path
  const defaultPath = protectedRoutes.length > 0 ? protectedRoutes[0].path : "unauthorized";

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
      path: "/forms",
      element: <EmptyLayout />,
      children: [
        {
          path: "/forms/:questionnaireId",
          element: <FinalView />,
        },
        {
          path: "/forms/init/:questionnaireId",
          element: <InitializeWeb />,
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
