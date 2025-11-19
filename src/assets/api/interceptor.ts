import axios from "axios";
import {
  getLogout,
  getState,
  setRedirectPath,
} from "../../redux/actions/actions";
import { openErrorDialog } from "../../utils/ui-components/pop-ups/ErrorDialog";

let store;

export const injectStore = (_store) => {
  store = _store;
};

const dev = import.meta.env.VITE_API_DEV;
const prod = import.meta.env.VITE_API_PROD;

const interceptor = axios.create({
  baseURL: import.meta.env.MODE === "development" ? dev : prod,
});

interceptor.interceptors.request.use(
  (req) => {
    // Don't override Authorization header if it's already set (e.g., for OTP verification)
    if (req.headers["Authorization"]) {
      return req;
    }

    const state = store?.getState();
    if (state?.auth?.authData) {
      try {
        const decryptedDefaultData = getState(state.auth.authData);
        const token =
          decryptedDefaultData?.token ||
          decryptedDefaultData?.tokens?.access_token ||
          decryptedDefaultData?.access_token ||
          decryptedDefaultData?.accessToken;

        if (token) {
          req.headers["Authorization"] = `Bearer ${token}`;
        }
      } catch (error) {
        console.error("Error retrieving auth token from interceptor:", error);
      }
    }
    return req;
  },
  (error) => {
    return Promise.reject(error);
  }
);

interceptor.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error?.response?.status === 401) {
      openErrorDialog("Failed", error?.response?.data?.comment);
      store.dispatch(getLogout());
      store.dispatch(setRedirectPath("/login"));
    } else if (error?.response?.status === 400) {
      openErrorDialog("Failed", error?.response?.data?.comment);
    } else {
      openErrorDialog("Failed", error?.response?.data?.comment);
    }
  }
);

export default interceptor;
