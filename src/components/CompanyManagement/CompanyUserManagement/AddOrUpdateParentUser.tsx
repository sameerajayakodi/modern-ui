import * as Yup from "yup";
import { Form, Formik } from "formik";
import { Button, CircularProgress, Divider, Grid, IconButton, InputAdornment, Typography, useMediaQuery, useTheme } from "@mui/material";
import { useState } from "react";

// custom components

// mui icons
import CallIcon from "@mui/icons-material/Call";
import AttachEmailIcon from "@mui/icons-material/AttachEmail";
import { gridSpacing } from "../../../store/constants";
import { applyGlobalValidations } from "../../../utils/utils";
import TextField from "../../../utils/ui-components/FormsUI/TextField";
import Switch from "../../../utils/ui-components/FormsUI/Switch";
import { useMutation } from "@tanstack/react-query";
import { createNewParent, replaceParent } from "../../../assets/api";
import { openSuccessDialog } from "../../../utils/ui-components/pop-ups/SuccessDialog";
import SelectWrapper from "../../../utils/ui-components/FormsUI/Select";
import RadioGroupWrapper from "../../../utils/ui-components/FormsUI/RadioGroup";
import { ParentUserInterface } from "../types";
import MultipleSelectCheckmarksWrapper from "../../../utils/ui-components/FormsUI/MultipleSelectCheckmarks";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import LockIcon from "@mui/icons-material/Lock";
import PersonIcon from "@mui/icons-material/Person";

const FORM_VALIDATION = Yup.object().shape({
  first_name: Yup.string().trim().required("First name required"),
  last_name: Yup.string().trim().required("Last name required"),
  mobile: Yup.string()
    .required("Please enter company contact number")
    .matches(
      /^((0)(?:(11|21|23|24|25|26|27|31|32|33|34|35|36|37|38|41|45|47|51|52|54|55|57|63|65|66|67|81|91)(0|2|3|4|5|7|9)|7(0|1|2|4|5|6|7|8)\d)\d{6},?)+$/,
      "Invalid mobile numbers pattern detected (e.g.., 07xxxxxxx or 011xxxxxxx)"
    ),
  email: Yup.string().email("Invalid email address").notRequired(),
  profile_id: Yup.number().required("Please select profile"),
  rateCard_id: Yup.number().required("Please select ratecard"),
  assign_channels: Yup.array()
    .of(
      Yup.object().shape({
        value: Yup.number().required("Channel value is required"),
      })
    )
    .required("Channel is required")
    .min(1, "At least one channel is required"),
  max_contact_list_count: Yup.number().required("Max contact list count is required"),
  status: Yup.boolean().required("Please select status"),
  is_opt_out_bypass: Yup.string()
    .required("Please select status")
    .test("status", "Please select status", (value) => value === "BYSPASS" || value === "NO_BYPASS"),
  username: Yup.string()
    .required("Username is required")
    .matches(/^[a-zA-Z0-9_]*$/, "Username can contain only letters, numbers, and underscores"),
  password: Yup.string()
    .max(255)
    .required("Password is required")
    .matches(/^\S*$/, "Password cannot contain spaces")
    .min(8, "Must contain at least 8 chanractres"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Your passwords do not match.")
    .required("Confirm password is required"),
  firstApprover: Yup.string().required("First apptover is required"),
  secondApprover: Yup.string().notRequired(),
});

function AddOrUpdateParentUser({
  initialItem,
  fetchData,
  setOpen,
}: {
  initialItem: ParentUserInterface;
  initialData: object;
  fetchData: () => void;
  setOpen: (boolean) => void;
}) {
  const theme: any = useTheme();
  const matchDownSM = useMediaQuery(theme.breakpoints.down("md"));
  const [passwordShow, setPasswordShow] = useState({
    password: "",
    showPassword: false,
    confirmPassword: "",
    showConfirmPassword: false,
  });
  const [isLoading, setIsLoading] = useState(false);

  const createParentUser = useMutation({
    mutationFn: (values: ParentUserInterface) => createNewParent(values),
  });

  const updateParentUser = useMutation({
    mutationFn: (values: ParentUserInterface) => replaceParent(values),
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

  return (
    <Grid container justifyContent="center" spacing={gridSpacing}>
      <Grid item xs={12}>
        <Formik
          validateOnMount={true}
          enableReinitialize
          initialValues={{
            ...initialItem,
          }}
          validationSchema={applyGlobalValidations(FORM_VALIDATION)}
          onSubmit={(values, { setSubmitting }) => {
            setIsLoading(true);
            if (values.id) {
              updateParentUser.mutate(values, {
                onSuccess: (res) => {
                  if (res.status === 201) {
                    fetchData();
                    setOpen(false);
                    setIsLoading(true);
                    openSuccessDialog("Success", `${values.first_name} ${values.last_name} has been successfully updated.`);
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
            } else {
              createParentUser.mutate(values, {
                onSuccess: (res) => {
                  if (res.status === 201) {
                    setIsLoading(true);
                    fetchData();
                    setOpen(false);
                    openSuccessDialog("Success", `${values.first_name} ${values.last_name} has been successfully created.`);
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
            }
          }}
        >
          {({ values, dirty, isSubmitting, isValid }) => (
            <Form>
              <Grid container columnSpacing={1}>
                <Grid container columnSpacing={1}>
                  <Grid item xs={12}>
                    <TextField required label="First Name" name="first_name" type="text" />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField required label="Last Name" name="last_name" type="text" />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      required
                      label="Contact"
                      name="mobile"
                      type="tel"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <CallIcon />
                          </InputAdornment>
                        ),
                      }}
                      onInput={(e: React.ChangeEvent<HTMLInputElement>) => {
                        e.target.value = e.target.value.replace(/[^0-9]/g, "");
                      }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      label="Email"
                      name="email"
                      type="text"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <AttachEmailIcon />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <SelectWrapper name="profile_id" label="User Profile" customHandleChange={() => {}} options={[]} />
                  </Grid>
                  <Grid item xs={12}>
                    <SelectWrapper name="rateCard_id" label="Rate Card" customHandleChange={() => {}} options={[]} required />
                  </Grid>
                  <Grid item xs={12}>
                    <MultipleSelectCheckmarksWrapper name="assign_channels" label="Assign Channels" options={[]} disabled={!values.rateCard_id} />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField label="Max Contact List Count" name="max_contact_list_count" type="number" />
                  </Grid>
                  <Grid item xs={12}>
                    <SelectWrapper name="first_level_approver" label="First Level Approver" customHandleChange={() => {}} options={[]} />
                  </Grid>
                  <Grid item xs={12}>
                    <Switch
                      name="allow_second_level_approver"
                      label={values.allow_second_level_approver ? "Enable Second Level Approver" : "Disabled Second Level Approver"}
                      style={{ co: "green" }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <SelectWrapper
                      name="second_level_approver"
                      label="Second Level Approver"
                      customHandleChange={() => {}}
                      options={[]}
                      disabled={!values.allow_second_level_approver}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <RadioGroupWrapper
                      name="is_opt_out_bypass"
                      label="Optout Bypass"
                      radioGroup={[
                        {
                          value: "BYSPASS",
                          label: "Baypass",
                        },
                        {
                          value: "NO_BYSPASS",
                          label: "No Bypass",
                        },
                      ]}
                      disabled={false}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Switch name="status" label={values.status ? "ACTIVE" : "INACTIVE"} style={{ co: "green" }} />
                  </Grid>
                  <Grid item xs={12}>
                    <Divider textAlign="left">
                      <Typography variant="caption" fontWeight={"bold"}>
                        Login Credentials
                      </Typography>
                    </Divider>
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      type={"text"}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PersonIcon />
                          </InputAdornment>
                        ),
                      }}
                      name="username"
                      placeholder="Username"
                      required
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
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
                      placeholder="Password"
                      required
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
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
                      name="confirmP_password"
                      placeholder="Confirm Password"
                      required
                    />
                  </Grid>
                </Grid>

                <Grid item lg={12} md={12} sm={12} xs={12}>
                  <Grid
                    item
                    xs={12}
                    gap={1}
                    sx={{
                      display: "flex",
                      justifyContent: "flex-end",
                      py: 2,
                    }}
                  >
                    {!matchDownSM && (
                      <Button
                        color="primary"
                        variant="contained"
                        type="button"
                        size="medium"
                        sx={{ ...theme.typography.button }}
                        onClick={() => setOpen(false)}
                      >
                        Cancel
                      </Button>
                    )}

                    <Button
                      color="primary"
                      variant="contained"
                      type="submit"
                      sx={{ ...theme.typography.button }}
                      size="medium"
                      disabled={!dirty || isSubmitting || !isValid}
                      startIcon={
                        isLoading && (
                          <CircularProgress
                            size={"20px"}
                            sx={{
                              mr: 1,
                              color: "gray",
                            }}
                          />
                        )
                      }
                    >
                      {initialItem.id ? "Update" : "Create"} Company
                    </Button>
                  </Grid>
                </Grid>
              </Grid>
            </Form>
          )}
        </Formik>
      </Grid>
    </Grid>
  );
}

export default AddOrUpdateParentUser;
