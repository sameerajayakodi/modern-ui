// Component for OTP verification

import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import { useTheme } from "@mui/material/styles";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useLocation, useNavigate } from "react-router-dom";
import CachedIcon from "@mui/icons-material/Cached";
import MainCard from "../../../utils/ui-components/MainCard";
import CountdownTimer from "../../../utils/ui-components/count-down";
import OtpInput from "../../../utils/ui-components/otp-input";
import Loader from "../../../utils/ui-components/Loader";
import { openSnackBar } from "../../../utils/ui-components/CustomSnackBar";
// import {AuthService} from "../../../assets/_services/auth-service";
import { connect } from "react-redux";
import { getLogout, getState, setRedirectPath } from "../../../redux/actions/actions";
import { CircularProgress } from "@mui/material";

// Pulina
import { setAuthState, setOTPMobile } from "../../../redux/actions/actions";
import { useDispatch, useSelector } from "react-redux";
import { resendPasswordResetOtp, verifyPasswordResetOtp } from "../../../assets/api";

const OTP_EXPIRY_TIME = Number(import.meta.env.VITE_OTP_EXPIRY) || 5*60*1000; // in minutes
const OTP_RESEND_TIME = Number(import.meta.env.VITE_OTP_RESEND) || 5*1000; // in seconds
const numInputs = 6;
const ForgotPasswordVerification = (props: any) => {
  const {
    setRedirectPath,
    setAuthState,
    setOTPMobile,
    getLogout,
    path,
  } = props;

  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch(); // Pulina
  const matchDownSM = useMediaQuery(theme.breakpoints.down("md"));

  const token = location?.state?.token;
  // const mobile = location?.state?.mobile || "?????????";

  // Pulina ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
  const store = useSelector((state: { auth: any }) => state?.auth);
  const mobile = String(store?.mobile) || "?????????";
  // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  const [startTime, setStartTime] = useState(store?.redirectPath?.state?.startTime);
  const expireTime = OTP_EXPIRY_TIME; // 3 minutes in milliseconds

  const [dateTimeAfterThreeDays, setdateTimeAfterThreeDays] = useState(startTime + expireTime) // otp expiry time

  const enableGetOtpTime = OTP_RESEND_TIME;

  const [otp, setOtp] = useState("");
  const [loadingOtp, setLoadingOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [disabledTime, setDisabledTime] = useState(
    startTime + enableGetOtpTime
  );
  const [countDown, setCountDown] = useState(
    disabledTime - new Date().getTime()
  );

  useEffect(() => {
    const interval = setInterval(() => {
      if (countDown > 0) {
        setCountDown(disabledTime - new Date().getTime());
      }
    }, 500);

    return () => clearInterval(interval);
  }, [countDown, dateTimeAfterThreeDays]);

  // Pulina
  useEffect(() => {
    if (path?.path === "/login") {
      // setRedirectPath(null);
      navigate("/login", path?.state);
    }
    else if (path) {
      navigate(path?.path, path?.state);
      // Optionally reset the redirect path in the store after navigating
    }
  }, [navigate, path])

  // // Pulina - commented out on 4/6/2024
  // useEffect(() => {
  //   setRedirectPath(null);
  //   window.onpopstate = ()=> {
  //       getLogout()
  //   }
  //   if (!token) {
  //       console.log('User data cannot be found', 'warning');
  //       navigate("/login");
  //   }
  // }, []);

  const clearOtp = () => {
    setOtp("");
  };

  const renderer = ({ days, hours, minutes, seconds, onCompleted }: any) => {
    if (onCompleted) {
      return (
        <Typography variant="h3" color="error">
          00 : 00
        </Typography>
      );
    } else {
      return (
        <Typography variant="h3" color="success">
          {minutes==="NaN" ? "00" : minutes} : {seconds==="NaN" ? "00" : seconds}
        </Typography>
      );
    }
  };

  const verify = async (values: any) => {
    setLoading(true);

    const input = {
      otp: values,
    };

    try {      
      const res = await verifyPasswordResetOtp(input);
      if (res.status === 200) {
        setAuthState(res.data.data);
        navigate("/change-password")
      }
      setLoading(false);
    }
    catch (error) {
      setLoading(false)
    }

  };

  const otpGet = async () => {
    setLoadingOtp(true);

    const response = await resendPasswordResetOtp();
    if (response.status === 200) {
      openSnackBar('OTP resent to your mobile number', 'success', 3000);
      setAuthState(response.data.data);
      setOTPMobile(response.data.data.mobile);
    }
    else {
      openSnackBar('Failed to resend OTP', 'error', 3000);
    }

    const state = { // OTP page details
      startTime: new Date().getTime(),
    }
    // redirect to OTP verification screen
    setRedirectPath(null, state);

    const newStartTime = state.startTime;
    setStartTime(newStartTime);
    setdateTimeAfterThreeDays(newStartTime + expireTime);
    setDisabledTime(newStartTime + enableGetOtpTime);
    setCountDown(enableGetOtpTime);
    setLoadingOtp(false);
  };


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
                  <Grid container alignItems="center" justifyContent="center">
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
                            justifyContent="start"
                            spacing={1}
                            marginBottom={6}
                          >
                            <Typography
                              fontWeight="bold"
                              color={theme.palette.grey[600]}
                              gutterBottom
                              variant={matchDownSM ? "h3" : "h2"}
                              textAlign={matchDownSM ? "center" : "center"}
                            >
                              Verification Code
                            </Typography>
                            <Typography
                              variant="caption"
                              fontSize="16px"
                              textAlign={matchDownSM ? "center" : "center"}
                            >
                              Enter the 6-digit code we've sent to +947*******
                              {mobile.slice(-3)}
                            </Typography>
                          </Stack>
                        </Grid>
                      </Grid>
                    </Grid>
                    <Grid item xs={12}>
                      <Grid
                        container
                        direction="row"
                        alignItems="center"
                        justifyContent="center"
                      >
                        <CountdownTimer
                          date={dateTimeAfterThreeDays}
                          renderer={renderer}
                          clear={clearOtp}
                        />
                      </Grid>
                    </Grid>
                    <Grid item xs={12} marginTop={2}>
                      <Grid
                        container
                        direction="row"
                        alignItems="center"
                        justifyContent="center"
                      >
                        <OtpInput
                          shouldAutoFocus
                          value={otp}
                          onChange={setOtp}
                          numInputs={numInputs}
                          inputType="number"
                          renderSeparator={
                            <span style={{ padding: 5 }}> - </span>
                          }
                          renderInput={(props) => (
                            <input
                              {...props}
                              style={{
                                width: matchDownSM ? "2.1em" : "3.5em",
                                height: matchDownSM ? "2.5em" : "3.5em",
                                textAlign: "center",
                                display: "inline-block",
                                border: "1px solid #ccc",
                                borderRadius: "4px",
                                boxSizing: "border-box",
                              }}
                            />
                          )}
                        />
                      </Grid>
                    </Grid>
                    <Grid item xs={12} marginTop={2} textAlign="center">
                      <Button
                        type="button"
                        color="info"
                        variant="contained"
                        disabled={otp.trim() === ""}
                        onClick={clearOtp}
                        sx={{ m: 2 }}
                      >
                        Clear
                      </Button>
                      <Button
                        color="info"
                        type="button"
                        variant="contained"
                        disabled={countDown > 0 || loadingOtp }
                        startIcon={
                          loadingOtp ? (
                            <CircularProgress
                              color="inherit"
                              sx={{ mr: 1 }}
                              size={20}
                            />
                          ) : (
                            <CachedIcon />
                          )
                        }
                        onClick={otpGet}
                      >
                        Get OTP
                      </Button>
                    </Grid>
                    <Grid item xs={12} marginY={3}>
                      <Divider
                        sx={{ backgroundColor: theme.palette.divider }}
                      />
                    </Grid>
                    <Button
                      fullWidth
                      variant="contained"
                      disabled={otp.length !== numInputs || loading}
                      // disabled={store?.requesting}
                      color="primary"
                      onClick={() => verify(otp)}
                    >
                      VERIFY
                    </Button>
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
                            // getLogout();
                            navigate("/forgot-password");
                          }}
                          sx={{marginTop: 2}}
                        >
                          <Typography>Go Back</Typography>
                        </Button>
                      </Grid>
                    </Grid>
                  </Grid>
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

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(ForgotPasswordVerification);
