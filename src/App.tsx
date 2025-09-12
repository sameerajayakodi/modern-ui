import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";

import { StyledEngineProvider } from "@mui/material";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createContext, useContext } from "react";
import { useSelector } from "react-redux";
import "./App.css";
import { injectStore } from "./assets/api/interceptor";
import Routes from "./components/Routes";
import { NavigationProvider } from "./components/Routes/NavigationProvider";
import { getState } from "./redux/actions/actions";
import themes from "./themes";
import CustomizedSnackbar from "./utils/ui-components/CustomSnackBar";
import FileViewer from "./utils/ui-components/FileViewer";
import ConfirmDialog from "./utils/ui-components/pop-ups/ConfirmDialog";
import ConfirmWithCommentDialog from "./utils/ui-components/pop-ups/ConfirmWithCommentDialog";
import CustomConfirmDialog from "./utils/ui-components/pop-ups/CustomConfirmDialog";
import ErrorDialog from "./utils/ui-components/pop-ups/ErrorDialog";
import SuccessDialog from "./utils/ui-components/pop-ups/SuccessDialog";
import useVersionCheck from "./utils/version-check";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 0,
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

export const PermissionContext = createContext<{
  permission: string;
  token: string;
  rememberMe: string;
}>({
  permission: "",
  token: "",
  rememberMe: "",
});
export const usePermissionContext = () => useContext(PermissionContext);

function App({ store }: any) {
  injectStore(store);
  const customization = useSelector((state: any) => state.customization);
  const authState = useSelector((state: any) => state.auth.authData);
  const rememberMe = useSelector(
    (state: any) => state.rememberMe.rememberMeData
  );
  const user = getState(authState);
  useVersionCheck(300000);

  return (
    <QueryClientProvider client={queryClient}>
      <StyledEngineProvider injectFirst>
        <ThemeProvider theme={themes(customization)}>
          <PermissionContext.Provider
            value={{
              permission: user?.user?.role?.feature_grant || "",
              token: user?.tokens?.access_token || "",
              rememberMe: rememberMe || false,
            }}
          >
            <NavigationProvider>
              <CssBaseline />
              <Routes />
              <ConfirmDialog />
              <CustomConfirmDialog />
              <SuccessDialog />
              <ErrorDialog />
              <ConfirmWithCommentDialog />
              <CustomizedSnackbar />
              <FileViewer />
            </NavigationProvider>
          </PermissionContext.Provider>
        </ThemeProvider>
      </StyledEngineProvider>
    </QueryClientProvider>
  );
}

export default App;
