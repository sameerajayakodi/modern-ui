import { lazy } from "react";

// project imports
import Loadable from "./RouteLoad/Loadable";
import { Navigate } from "react-router-dom";
import MinimalLayout from "../MinimalLayout";
import { element } from "prop-types";
import EmptyLayout from "../MinimalLayout/empty-layout";
// import LocationTrackingGoogleMap from "../LocationTracking/TrackingGoogleMap";

const Login = Loadable(
  lazy(() => import("../Authentication/authentication/login"))
);
const MobileNumberVerify = Loadable(
  lazy(() => import("../Authentication/verification/verify-mobile"))
);
const SignUp = Loadable(
  lazy(() => import("../Authentication/authentication/register"))
);
const LocationTrackingFailure = Loadable(
  lazy(() => import("../LocationTracking/TrackingFaliure"))
);
const LocationTracking = Loadable(lazy(() => import("../LocationTracking")));
const UserNameEnter = Loadable(
  lazy(() => import("../Authentication/verification/enter-mobile"))
);
const ForgotPasswordVerification = Loadable(
  lazy(() => import("../Authentication/verification/verify-pwd"))
);
const ResetPassword = Loadable(
  lazy(() => import("../ResetUserPassword/resetPassword"))
);
const FinalView = Loadable(lazy(() => import("../Questionnaire/FinalView")));
const InitializeWeb = Loadable(
  lazy(() => import("../Questionnaire/InitializeWeb"))
);

// ==============================|| AUTHENTICATION ROUTING ||============================== //

function UnauthorizedRoutes(token: string) {
  return [
    {
      path: "/",
      element: <MinimalLayout />,
      children: token
        ? [
            {
              path: "/",
              element: <Login />,
            },
            {
              path: "login",
              element: <Login />,
            },
            {
              path: "verify-mobile",
              element: <MobileNumberVerify />,
            },
            {
              path: "signup",
              element: <SignUp />,
            },
            {
              path: "forgot-password",
              element: <UserNameEnter />,
            },
            {
              path: "verify-password",
              element: <ForgotPasswordVerification />,
            },
            {
              path: "change-password",
              element: <ResetPassword />,
            },
          ]
        : [
            {
              path: "forgot-password",
              element: <UserNameEnter />,
            },
            {
              path: "/",
              element: <Login />,
            },
            // To disable access at login page without token
            // {
            //   path: "verify-mobile",
            //   element: <MobileNumberVerify />,
            // },
            {
              path: "login",
              element: <Login />,
            },
            {
              path: "signup",
              element: <SignUp />,
            },
            {
              path: "location-tracking/:token",
              element: <LocationTracking />,
            },
            // {
            //   path: "location-tracking/googlemap/:token",
            //   element: <LocationTrackingGoogleMap />,
            // },
            {
              path: "location-failure",
              element: <LocationTrackingFailure />,
            },
          ],
    },
    {
      path: "/forms",
      element: <EmptyLayout />,
      children: [
        {
          path: "init/:questionnaireId",
          element: <InitializeWeb />,
        },
      ],
    },
    {
      path: "/public",
      element: <EmptyLayout />,
      children: [
        {
          path: ":questionnaireId",
          element: <FinalView />,
        },
      ],
    },
    {
      path: "*",
      element: <Navigate to="/login" />,
    },
  ];
}

export default UnauthorizedRoutes;
