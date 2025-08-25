import * as Yup from "yup";
import { Form, Formik } from "formik";
import { Button, CircularProgress, Grid, InputAdornment } from "@mui/material";
import IconButton from "@mui/material/IconButton";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import LockIcon from "@mui/icons-material/Lock";
import React, { useState } from "react";
import { ResetPasswordInterface } from "./types";
import TextField from "../../utils/ui-components/FormsUI/TextField";
import { useMutation } from "@tanstack/react-query";
import { ResetUserPassword } from "../../assets/api";
import { openSuccessDialog } from "../../utils/ui-components/pop-ups/SuccessDialog";

function ResetPassword({
  initialItem,
  fetchData,
  setOpen,
}: {
  initialItem: ResetPasswordInterface;
  initialData: object;
  fetchData: () => void;
  setOpen: (boolean) => void;
}) {
  const [passwordShow, setPasswordShow] = React.useState({
    old_password: "",
    showOldPassword: false,
    password: "",
    showPassword: false,
    confirmPassword: "",
    showConfirmPassword: false,
  });

  const [isLoading, setIsLoading] = useState(false);

  const FORM_VALIDATION = Yup.object().shape({
    old_password: Yup.string()
      .max(50)
      .matches(/^\S*$/, "Password cannot contain spaces")
      .min(8, "Must contain at least 8 chanractres")
      .test("password", "Old password is required", (value) => {
        return initialItem?.id ? true : !!value;
      }),
    password: Yup.string()
      .max(50)
      .required("Password is required")
      .matches(/^\S*$/, "Password cannot contain spaces")
      .min(8, "Must contain at least 8 chanractres"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password")], "Your passwords do not match.")
      .required("Please retype your password."),
  });

  const handleClickShowPassword = () => {
    setPasswordShow({
      ...passwordShow,
      showPassword: !passwordShow.showPassword,
    });
  };

  const handleClickShowConfirmPassword = () => {
    setPasswordShow({
      ...passwordShow,
      showConfirmPassword: !passwordShow.showConfirmPassword,
    });
  };

  const handleClickShowOldPassword = () => {
    setPasswordShow({
      ...passwordShow,
      showOldPassword: !passwordShow.showOldPassword,
    });
  };

  const resetPassword = useMutation({
    mutationFn: (values: { id?: number; old_password: string; new_password: string }) => ResetUserPassword(values),
  });

  return (
    <Formik
      initialValues={initialItem}
      enableReinitialize
      validationSchema={FORM_VALIDATION}
      onSubmit={(values, { setSubmitting }) => {
        const data = {
          id: values.id,
          old_password: values.password,
          new_password: values.confirm_password,
        };
        resetPassword.mutate(data, {
          onSuccess: (res) => {
            if (res.status === 201) {
              fetchData();
              setOpen(false);
              setIsLoading(true);
              openSuccessDialog("Success", `Password has been successfully updated.`);
            } else {
              setIsLoading(true);
              setSubmitting(false);
            }
          },
          onError: () => {
            setSubmitting(false);
            setIsLoading(true);
          },
        });
      }}
    >
      {({ values, dirty, isSubmitting, isValid }) => (
        <Form>
          <Grid container spacing={1}>
            {!values.id && (
              <Grid item xs={12}>
                <TextField
                  required={!values.id}
                  type={passwordShow.showOldPassword ? "text" : "password"}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton aria-label="toggle password visibility" onClick={handleClickShowOldPassword} edge="end">
                          {passwordShow.showOldPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  name="old_password"
                  placeholder="Old Password"
                />
              </Grid>
            )}
            <Grid item xs={12}>
              <TextField
                required
                type={passwordShow.showPassword ? "text" : "password"}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton aria-label="toggle password visibility" onClick={handleClickShowPassword} edge="end">
                        {passwordShow.showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                name="password"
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
                placeholder="Confirm Password"
              />
            </Grid>
            <Grid
              item
              xs={12}
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                py: 2,
              }}
            >
              <Button color="primary" variant="contained" type="submit" disabled={!dirty || isSubmitting || !isValid}>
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
              </Button>
            </Grid>
          </Grid>
        </Form>
      )}
    </Formik>
  );
}

export default ResetPassword;
