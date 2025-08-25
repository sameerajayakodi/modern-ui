import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import * as React from "react";
import Button from "@mui/material/Button";
import { useTheme } from "@mui/material/styles";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import InputAdornment from "@mui/material/InputAdornment";
import { useLocation, useNavigate } from "react-router-dom";
import MainCard from "../../../utils/ui-components/MainCard";
import TextField from "../../../utils/ui-components/FormsUI/TextField";
import Checkbox from "../../../utils/ui-components/FormsUI/Checkbox";
import Loader from "../../../utils/ui-components/Loader";
import { openSnackBar } from "../../../utils/ui-components/CustomSnackBar";
// import {AuthService} from "../../../assets/_services/auth-service";
import { connect } from "react-redux";
import { getLogout, setRedirectPath, setAuthState, setOTPMobile } from "../../../redux/actions/actions";
import { forgotPassword } from "../../../assets/api";

const UserNameEnter = (props: any) => {
  const {
    setRedirectPath,
    getLogout,
    setAuthState,
    setOTPMobile,
    // path,
  } = props;
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [loading, setLoading] = useState(false);
  const matchDownSM = useMediaQuery(theme.breakpoints.down("md"));

  useEffect(() => {
    // setRedirectPath(null);
    // if (!location?.state?.token) {
    //     openSnackBar('User cannot be found', 'warning');
    //     navigate("/login");
    // }
    // window.onpopstate = ()=> {
    //     getLogout()
    // }
  }, []);

  const INITIAL_FORM_STATE = {
    username: "",
  };

  const FORM_VALIDATION = Yup.object().shape({
    username: Yup.string()
      .required("Please enter your username")
      .matches(/^\S+$/, "Username cannot contain spaces"),
  });

  return (
    <Grid className="container">
      <Grid container direction="column" justifyContent="center">
        <Grid item xs={12}>
          <Grid container justifyContent="center" alignItems="center">
            <Grid item sx={{ m: { xs: 1, sm: 3 }, mb: 0 }}>
              <MainCard
                sx={{
                  maxWidth: { xs: 400, lg: 475 },
                  "& > *": {
                    flexGrow: 1,
                    flexBasis: "50%",
                  },
                }}
                content={false}
              >
                <Box sx={{ p: { xs: 3, sm: 3, xl: 5 } }}>
                    <Formik
                      enableReinitialize
                      initialValues={{
                        ...INITIAL_FORM_STATE,
                      }}
                      validationSchema={FORM_VALIDATION}
                      onSubmit={async(values: any) => {
                        setLoading(true);
                        let input = {
                          username: values.username,
                        };
                        const res = await forgotPassword(input);
                        setLoading(false);
                        if (res.status == 200) {
                          setAuthState(res.data.data);
                          setOTPMobile(res.data.data.mobile);
                          const state = { // OTP page details
                            startTime: new Date().getTime(),
                          }
                          setRedirectPath(null, state)
                          navigate("/verify-password")
                        }
                      }}
                    >
                      {({ values, dirty, isSubmitting, isValid }) => (
                        <Form>
                          <Grid container spacing={2} alignItems="center" justifyContent="center">
                          <Grid item xs={12}>
                            <Grid
                              container
                              direction={matchDownSM ? "column-reverse" : "row"}
                              alignItems="center"
                              justifyContent="center"
                            >
                              <Grid item>
                                <Stack
                                  alignItems="center"
                                  justifyContent="center"
                                  spacing={1}
                                  marginBottom={2}
                                >
                                  <Typography
                                    fontWeight="bold"
                                    color={theme.palette.primary.main}
                                    gutterBottom
                                    variant={matchDownSM ? "h2" : "h1"}
                                    textAlign={
                                      matchDownSM ? "center" : "center"
                                    }
                                  >
                                    Enter Username
                                  </Typography>
                                  <Typography
                                    variant="caption"
                                    fontSize="16px"
                                    textAlign={
                                      matchDownSM ? "center" : "center"
                                    }
                                  >
                                    We will send a verification code to your registered mobile number
                                  </Typography>
                                </Stack>
                              </Grid>
                            </Grid>
                          </Grid>
                          <Grid item xs={12}>
                            <TextField
                              // size="normal"
                              required
                              type="text"
                              name="username"
                              label="Username"
                              placeholder="Enter your username"
                            />
                          </Grid>

                          {/* <Grid item xs={12}>
                            <Stack direction="row" marginTop={3}>
                              <Checkbox
                                name="termsAndPrivacy"
                                color="primary"
                                legend={
                                  <Typography variant="caption" fontSize="14px">
                                    I agree to the{" "}
                                    <a
                                      href="ada-user-react/src/components#"
                                      style={{
                                        textDecoration: "none",
                                        color: theme.palette.primary.main,
                                      }}
                                    >
                                      Terms of Services
                                    </a>{" "}
                                    and{" "}
                                    <a
                                      href="ada-user-react/src/components#"
                                      style={{
                                        textDecoration: "none",
                                        color: theme.palette.primary.main,
                                      }}
                                    >
                                      Privacy Policy
                                    </a>
                                    .
                                  </Typography>
                                }
                                customHandleChange={() => {}}
                              />
                            </Stack>
                          </Grid> */}
                          {/* <Grid item xs={12} marginY={3}>
                                                        <Divider sx={{backgroundColor: theme.palette.divider}}/>
                                                    </Grid> */}
                          <Grid item xs={12}>
                            <Button
                              fullWidth
                              variant="contained"
                              type="submit"
                              // disabled={!isValid || isSubmitting || loading}
                              color="primary"
                            >
                              VERIFY MOBILE
                            </Button>
                          </Grid>
                          <Grid item xs={12}>
                            <Divider />
                          </Grid>
                          <Grid item>
                            <Grid
                              item
                              container
                              direction="column"
                              alignItems="center"
                              xs={12}
                            >
                              <Button
                                type="button"
                                onClick={() => {
                                  getLogout();
                                  navigate("/login");
                                }}
                              >
                                Back to Login
                              </Button>
                            </Grid>
                          </Grid>
                        </Grid>
                        </Form>
                      )}
                    </Formik>
                </Box>
              </MainCard>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
      {loading && <Loader />}
    </Grid>
  );
};

// export function mobileValidate(values: any, setLoading: Function, navigate: Function, userId: string, clearOTP: Function, resetTimer: Function) {
//     setLoading(true);
//     let formData = {
//         mobile: values.mobile
//     }
//     AuthService.validateMobile(formData).then(
//         response => {
//             if (response.isSuccess) {
//                 navigate('/verify-mobile', {
//                     state: {
//                         mobile: values.mobile
//                     }
//                 });
//                 setLoading(false);
//                 openSnackBar(response.data.comment, 'success');
//                 clearOTP();
//                 resetTimer();
//             } else {
//                 setLoading(false);
//             }
//         }
//     )
// }

const mapStateToProps = (state: any) => ({
  path: state.auth.redirectPath,
});

const mapDispatchToProps = (dispatch: any) => {
  return {
    setRedirectPath: (path: string, state: any) =>
      dispatch(setRedirectPath(path, state)),
    getLogout: () => dispatch(getLogout()),
    setAuthState: (data: any) => dispatch(setAuthState(data)),
    setOTPMobile: (mobile: string) => dispatch(setOTPMobile(mobile)),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(UserNameEnter);
