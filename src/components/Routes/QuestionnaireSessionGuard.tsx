import React from "react";
import { Navigate } from "react-router-dom";
import Loadable from "./RouteLoad/Loadable";
import { lazy } from "react";
import { useSelector } from "react-redux";

const FinalView = Loadable(lazy(() => import("../Questionnaire/FinalView")));
const InitializeWeb = Loadable(
  lazy(() => import("../Questionnaire/InitializeWeb"))
);

const clearQuestionnaireData = () => {
  // Clear session token
  localStorage.removeItem("session_token");
  // Clear all questionnaire answers
  const keys = Object.keys(localStorage);
  keys.forEach((key) => {
    if (key.startsWith("questionnaire_answers_")) {
      localStorage.removeItem(key);
    }
  });
};

const QuestionnaireSessionGuard: React.FC = () => {
  const sessionToken = localStorage.getItem("session_token");
  const questionnaireData = useSelector((state: any) => state.auth.authData);

  if (!sessionToken || !questionnaireData) {
    clearQuestionnaireData();
    return <InitializeWeb />;
  }

  try {
    const payload = JSON.parse(atob(sessionToken.split(".")[1]));
    const currentTime = Date.now() / 1000;
    if (payload.exp < currentTime) {
      clearQuestionnaireData();
      return <InitializeWeb />;
    }
    return <FinalView />;
  } catch (error) {
    clearQuestionnaireData();
    return <InitializeWeb />;
  }
};

export default QuestionnaireSessionGuard;
