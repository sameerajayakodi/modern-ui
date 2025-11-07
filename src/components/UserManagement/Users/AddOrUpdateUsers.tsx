import * as Yup from "yup";
import { Form, Formik } from "formik";

import {
  Button,
  Grid,
  Typography,
  useTheme,
  Divider,
  InputAdornment,
  IconButton,
  CircularProgress,
} from "@mui/material";
import { gridSpacing } from "../../../store/constants";

import TextField from "../../../utils/ui-components/FormsUI/TextField";

import { useState } from "react";
import { UserInterface } from ".";
import SelectWrapper from "../../../utils/ui-components/FormsUI/Select";
import { openSnackBar } from "../../../utils/ui-components/CustomSnackBar";
import { addNewUser, updateUser, changeUserPassword, createUser } from "../../../assets/api";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Visibility from "@mui/icons-material/Visibility";

function AddOrUpdateUsers({
  initialData,
  initialItem,
  setOpen,
  fetchData,
}: {
  initialData: any;
  initialItem: UserInterface;
  setOpen: (boolean) => void;
  fetchData: () => void;
}) {
  const theme: any = useTheme();
  const mode = initialItem.id === 0 ? 1 : 2; // 1 for Add, 2 for Update

  const [confirmButtonPressed, setConfirmButtonPressed] = useState(false);

  const handleAddUser = async (values: any, validateForm, setTouched) => {
    setConfirmButtonPressed(true);

    const fields = ["fname", "lname", "userName", "mobile", "email", "password", "confirmPassword"];
    const errors = await validateForm();

    const relevantErrors = Object.keys(errors)
      .filter((key) => fields.includes(key))
      .reduce((acc, key) => ({ ...acc, [key]: errors[key] }), {});

    // Touch only the relevant fields
    setTouched(Object.fromEntries(fields.map((f) => [f, true])));

    if (Object.keys(relevantErrors).length !== 0) {
      setConfirmButtonPressed(false);
      return null;
    }
    if (values.password !== values.confirmPassword) {
      openSnackBar("Passwords do not match", "error", 3000);
      setConfirmButtonPressed(false);
      return;
    }

    const formData = {
      first_name: values.fname,
      last_name: values.lname,
      username: values.userName,
      mobile: values.mobile,
      email: values.email,
      role: values.role,
      password: values.password,
      // confirmPassword: values.confirmPassword,
    };

    let response;
    try {
      response = await createUser(formData);
    } catch (error) {
      openSnackBar(String(error), "error", 3000);
    } finally {
      setConfirmButtonPressed(false);

      if (response.status === 201) {
        fetchData(); // Refresh the user list
        openSnackBar(`New User added successfully`, "success", 3000);
      }

      setOpen(false);
    }
  };

  const handleUpdateUser = async (values: any, validateForm, setTouched) => {
    setConfirmButtonPressed(true);

    const fields = ["fname", "lname", "userName", "mobile", "email"];
    const errors = await validateForm();

    const relevantErrors = Object.keys(errors)
      .filter((key) => fields.includes(key))
      .reduce((acc, key) => ({ ...acc, [key]: errors[key] }), {});

    // Touch only the relevant fields
    setTouched(Object.fromEntries(fields.map((f) => [f, true])));

    if (Object.keys(relevantErrors).length !== 0) {
      setConfirmButtonPressed(false);
      return null;
    }

    const formData = {
      first_name: values.fname,
      last_name: values.lname,
      username: values.userName,
      mobile: values.mobile,
      role: values.role,
      email: values.email,
    };

    try {
      const response = await updateUser(formData, values.id);
      if (response.status === 200) {
        fetchData(); // Refresh the user list
        openSnackBar(`User updated successfully`, "success", 3000);
      }
    } catch (error) {
      openSnackBar(String(error), "error", 3000);
    } finally {
      setConfirmButtonPressed(false);
      setOpen(false);
    }
  };

  const handleChangePassword = async (values: any, validateForm, setTouched) => {
    setConfirmButtonPressed(true);

    const fields = ["password", "confirmPassword"];
    const errors = await validateForm();

    const relevantErrors = Object.keys(errors)
      .filter((key) => fields.includes(key))
      .reduce((acc, key) => ({ ...acc, [key]: errors[key] }), {});

    // Touch only the relevant fields
    setTouched(Object.fromEntries(fields.map((f) => [f, true])));

    if (Object.keys(relevantErrors).length !== 0) {
      setConfirmButtonPressed(false);
      return null;
    }

    if (values.password !== values.confirmPassword) {
      openSnackBar("Passwords do not match", "error", 3000);
      setConfirmButtonPressed(false);
      return;
    }

    const formData = {
      password: values.password,
    };

    const admin_id = values.id;

    try {
      const response = await updateUser(formData, admin_id);
      if (response.status === 200) {
        openSnackBar(`Password changed successfully`, "success", 3000);
      }
    } catch (error) {
      openSnackBar(String(error), "error", 3000);
    } finally {
      setConfirmButtonPressed(false);
      setOpen(false);
    }
  };

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <Grid container justifyContent="center" spacing={gridSpacing}>
      <Grid item xs={12}>
        <Formik
          initialValues={initialItem}
          onSubmit={() => {}} // Prevent default form submission
          validationSchema={Yup.object().shape({
            fname: Yup.string()
              .required("First name is required")
              .matches(/^\S(.*\S)?$/, "Cannot contain spaces at the start or end"),
            lname: Yup.string()
              .required("Last name is required")
              .matches(/^\S(.*\S)?$/, "Cannot contain spaces at the start or end"),
            userName: Yup.string().required("Username is required").matches(/^\S+$/, "Username cannot contain spaces"),
            email: Yup.string().email("Invalid email format").required("Email is required"),
            mobile: Yup.string()
              .required("Mobile number is required")
              .min(9, "Mobile number is of insufficient length")
              .max(11, "Mobile number cannot exceed 10 digits")
              .matches(/^(07\d{8}|947\d{8}|7\d{8})$/, "Use either 947xx, 07xx, 7xx format"),

            password: Yup.string()
              .required("Password is required")
              .min(6, "Password must be at least 6 characters long")
              .max(30, "Password cannot exceed 30 characters")
              .matches(/^\S*$/, "Password cannot contain spaces")
              .matches(
                /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
                "Password must contain at least one letter, one number, and one special character out of [@, $, !, %, *, ?, &]"
              ),
            confirmPassword: Yup.string()
              .required("Confirm password is required")
              .oneOf([Yup.ref("password")], "Passwords must match"),
          })}
        >
          {({ values, errors, touched, validateForm, setTouched }) => (
            <Form>
              <Grid container columnSpacing={1}>
                {/* Password Section */}
                <Grid item xs={12}>
                  <Typography variant="subtitle2">Change Account Details</Typography>
                  <Divider sx={{ mb: 2 }} />
                </Grid>
                <Grid item xl={12} xs={12} md={12}>
                  <TextField
                    required
                    label="First Name"
                    name="fname"
                    type="text"
                    error={touched.fname && errors.fname}
                  />
                </Grid>
                <Grid item xl={12} xs={12} md={12}>
                  <TextField
                    required
                    label="Last Name"
                    name="lname"
                    type="text"
                    error={touched.lname && errors.fname}
                  />
                </Grid>
                <Grid item xl={12} xs={12} md={12}>
                  <TextField
                    required
                    label="Username"
                    name="userName"
                    type="text"
                    error={touched.userName && errors.userName}
                  />
                </Grid>
                <Grid item xl={12} xs={12} md={12}>
                  <TextField required label="Email" name="email" type="email" error={touched.email && errors.email} />
                </Grid>
                <Grid item xl={12} xs={12} md={12}>
                  <TextField
                    required
                    label="Mobile Number"
                    name="mobile"
                    type="text"
                    error={touched.mobile && errors.mobile}
                  />
                </Grid>

                <Grid item columnSpacing={1}>
                  <Grid item minWidth={100}>
                    <SelectWrapper
                      required
                      name="role"
                      label="Role"
                      customHandleChange={() => {}}
                      options={initialData.roles}
                    />
                  </Grid>
                </Grid>

                {mode === 2 && (
                  <Grid item xs={12} sx={{ display: "flex", justifyContent: "end" }}>
                    <Button
                      variant="contained"
                      type="button"
                      sx={{ ...theme.typography.button }}
                      disabled={confirmButtonPressed}
                      onClick={() => handleUpdateUser(values, validateForm, setTouched)}
                      startIcon={confirmButtonPressed ? <CircularProgress color="inherit" size={15} /> : null}
                    >
                      Save
                    </Button>
                  </Grid>
                )}

                {/* Password Section */}
                <Grid item xs={12} mt={2}>
                  <Typography variant="subtitle2">{mode === 1 ? "Set Password" : "Change Password"}</Typography>
                  <Divider sx={{ mb: 2 }} />
                </Grid>
                <Grid item xl={12} xs={12} md={12}>
                  <TextField
                    required
                    label="New Password"
                    name="password"
                    error={touched.password && errors.password}
                    type={showPassword ? "text" : "password"}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xl={12} xs={12} md={12}>
                  <TextField
                    required
                    label="Confirm Password"
                    name="confirmPassword"
                    error={touched.confirmPassword && errors.confirmPassword}
                    type={showConfirmPassword ? "text" : "password"}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end">
                            {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid item xs={12} sx={{ display: "flex", justifyContent: "end" }}>
                  <Button
                    variant="contained"
                    type="button"
                    disabled={confirmButtonPressed}
                    sx={{ ...theme.typography.button }}
                    onClick={(e) => {
                      e.preventDefault();
                      mode === 1
                        ? handleAddUser(values, validateForm, setTouched)
                        : handleChangePassword(values, validateForm, setTouched);
                    }}
                    startIcon={confirmButtonPressed ? <CircularProgress color="inherit" size={15} /> : null}
                  >
                    {mode === 1 ? "Save" : "Confirm"}
                  </Button>
                </Grid>
              </Grid>
            </Form>
          )}
        </Formik>
      </Grid>
    </Grid>
  );
}

export default AddOrUpdateUsers;
