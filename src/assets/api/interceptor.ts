import axios from "axios";
import { useSelector } from "react-redux";
import { getLogout, getState, setRedirectPath } from "../../redux/actions/actions";
import { openErrorDialog } from "../../utils/ui-components/pop-ups/ErrorDialog";

let store;

export const injectStore = (_store) => {
  store = _store;
};
  
const dev = import.meta.env.VITE_API_DEV;
const prod = import.meta.env.VITE_API_PROD;

const interceptor = axios.create({
  baseURL: import.meta.env.MODE === "development" ? dev : prod
});


interceptor.interceptors.request.use(
  (req) => {
    const authState = useSelector((state: any) => state.auth.authData);
    const user = getState(authState);
    const token = user?.tokens?.access_token;
   if (token) req.headers["Authorization"] = `Bearer ${token}`;
    req.headers["Content-Type"] = "application/json";
    req.headers["Accept"] = "application/json";
    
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
