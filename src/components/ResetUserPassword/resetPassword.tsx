// Reset password component when user can't remember login credentials

import PropTypes from "prop-types";
import * as Yup from "yup";
import { Form, Formik } from "formik";
import { Button, CircularProgress, Divider, Grid, InputAdornment, Stack, Typography, useMediaQuery, useTheme } from "@mui/material";
import IconButton from "@mui/material/IconButton";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import LockIcon from "@mui/icons-material/Lock";
import TextField from "../../utils/ui-components/FormsUI/TextField";
import React, { useState } from "react";
import ButtonWrapper from "../../utils/ui-components/FormsUI/Button";
import { resetUserPassword } from "../../assets/api";
import { applyGlobalValidations } from "../../utils/utils";
import { openSnackBar } from "../../utils/ui-components/CustomSnackBar";
import { useNavigate } from "react-router-dom";
import AuthCardWrapper from "../Authentication/AuthCardWrapper";
import site_landing_light from "../../assets/images/zm_light_logo.png";
import site_landing_dark from "../../assets/images/zm_dark_logo.png";

export interface UpdatePasswordValues {
  newPassword: string;
  confirmPassword: string;
}

function ResetPassword() {
  const [passwordShow, setPasswordShow] = React.useState({
    newPassword: "",
    showNewPassword: false,
    confirmPassword: "",
    showConfirmPassword: false,
  });

  const theme = useTheme();
  const matchDownSM = useMediaQuery(theme.breakpoints.down("md"));
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);

  const FORM_VALIDATION = Yup.object().shape({
    newPassword: Yup.string()
      .required("Password is required")
      .min(6, "Password must be at least 6 characters long")
      .max(30, "Password cannot exceed 30 characters")
      .matches(/^\S*$/, "Password cannot contain spaces")
      .matches(/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/, "Password must contain at least one letter, one number, and one special character out of [@, $, !, %, *, ?, &]"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("newPassword")], "Your passwords do not match.")
      .required("Please retype your password to confirm"),
  });

  const handleClickShowNewPassword = () => {
    setPasswordShow({
      ...passwordShow,
      showNewPassword: !passwordShow.showNewPassword,
    });
  };

  const handleClickShowConfirmPassword = () => {
    setPasswordShow({
      ...passwordShow,
      showConfirmPassword: !passwordShow.showConfirmPassword,
    });
  };

  const resetPassword = (itemData: UpdatePasswordValues, setSubmitting: (isSubmitting: boolean) => void) => {
    const formData = {
      newPassword: itemData.newPassword,
    };
    setIsLoading(true);
    resetUserPassword(formData)
      .then((response) => {
        if (response.status === 200) {
          setIsLoading(false);
          openSnackBar("Password reset succefully", "success", 6000);
          navigate("/login");
        } else {
          setIsLoading(false);
          setSubmitting(false);
        }
      })
      .finally(() => {
        setIsLoading(false);
        setSubmitting(false);
      });
  };

  return (
    <AuthCardWrapper>
      <Formik
        initialValues={{
          newPassword: "",
          confirmPassword: "",
        }}
        enableReinitialize
        validationSchema={applyGlobalValidations(FORM_VALIDATION)}
        onSubmit={(values: any, { setSubmitting }) => {
          resetPassword(values, setSubmitting);
        }}
      >
        {({ dirty, isSubmitting, isValid }) => (
          <Form>
            <Grid container spacing={1} alignItems={"center"} justifyContent="center">
              <Grid item container spacing={2} alignItems="center" justifyContent="start">
                <Grid item>
                  <img height="40" src={theme.palette.mode === "light" ? site_landing_light : site_landing_dark} alt="logo" />
                </Grid>
              </Grid>
              <Grid item paddingBottom={4}>
                <Grid container direction={matchDownSM ? "column-reverse" : "row"} alignItems="center" justifyContent="center">
                  <Grid item>
                    <Stack alignItems="start" justifyContent="start" spacing={1}>
                      <Typography fontWeight="bold" color={theme.palette.grey[600]} gutterBottom variant={matchDownSM ? "h3" : "h2"}>
                        Reset Password
                      </Typography>
                      <Typography variant="caption" fontSize="16px" textAlign={matchDownSM ? "center" : "inherit"}>
                        OTP verified successfully. You can now reset your password.
                      </Typography>
                    </Stack>
                  </Grid>
                </Grid>
              </Grid>

              {/* <Grid item xs={12}>
              <Typography 
                fontWeight="bold"
                color={theme.palette.primary.main}
                gutterBottom
                variant={matchDownSM ? "h2" : "h1"}
                textAlign={
                  matchDownSM ? "center" : "center"
                }
              >
                Reset Password
              </Typography>
            </Grid> */}

              <Grid item xs={12}>
                <TextField
                  required
                  type={passwordShow.showNewPassword ? "text" : "password"}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton aria-label="toggle password visibility" onClick={handleClickShowNewPassword} edge="end">
                          {passwordShow.showNewPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  name="newPassword"
                  // label="Password"
                  placeholder="New Password"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  required
                  type={passwordShow.showConfirmPassword ? "text" : "password"}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton aria-label="toggle password visibility" onClick={handleClickShowConfirmPassword} edge="end">
                          {passwordShow.showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  name="confirmPassword"
                  // label="Confirm Password"
                  placeholder="Confirm Password"
                />
              </Grid>
              <Grid
                item
                xs={12}
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                }}
              >
                <ButtonWrapper fullWidth color="primary" variant="contained" type="submit" disabled={!dirty || isSubmitting || !isValid}>
                  {isLoading && (
                    <CircularProgress
                      size={"20px"}
                      sx={{
                        mr: 1,
                        color: "gray",
                      }}
                    />
                  )}{" "}
                  Save password
                </ButtonWrapper>
              </Grid>
              <Grid item xs={12}>
                <Divider />
              </Grid>
              <Grid
                item
                xs={12}
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                }}
              >
                <Button fullWidth type="button" color="primary" onClick={() => navigate("/login")}>
                  Back to login
                </Button>
              </Grid>
            </Grid>
          </Form>
        )}
      </Formik>
    </AuthCardWrapper>
  );
}

export default ResetPassword;
