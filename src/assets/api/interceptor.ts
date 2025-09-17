import { openErrorDialog } from "../../utils/ui-components/pop-ups/ErrorDialog";
import { getLogout, getState, setRedirectPath } from "../../redux/actions/actions";
import axios from "axios";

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
    if (store?.getState()?.auth?.authData) {
      const decryptedDefaultData = getState(store?.getState()?.auth?.authData);
      req.headers["Authorization"] = `Bearer ${decryptedDefaultData.tokens.access_token}`;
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
