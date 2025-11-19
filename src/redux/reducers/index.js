import { combineReducers } from "redux";

import authReducer from "./auth-reducer";
import customizationReducer from "./customization-reducer";
// import campaignCreationReducer from "./campaign-creation-reducer";
import questionnaireBuilderReducer from "../slices/questionnaireBuilderSlice";
import rememberMeReducer from "./rememberMe-reducer";

export default combineReducers({
  auth: authReducer,
  rememberMe: rememberMeReducer,
  customization: customizationReducer,
  questionnaireBuilder: questionnaireBuilderReducer,
  // campaignCreation: campaignCreationReducer,
});
