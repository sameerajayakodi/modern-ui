import * as Yup from "yup";
import { Form, Formik } from "formik";
import { Button, CircularProgress, Grid, InputAdornment, useMediaQuery, useTheme } from "@mui/material";
import { useState } from "react";

// custom components

// mui icons
import CallIcon from "@mui/icons-material/Call";
import HomeIcon from "@mui/icons-material/Home";
import AttachEmailIcon from "@mui/icons-material/AttachEmail";
import { gridSpacing } from "../../../store/constants";
import { applyGlobalValidations } from "../../../utils/utils";
import TextField from "../../../utils/ui-components/FormsUI/TextField";
import Switch from "../../../utils/ui-components/FormsUI/Switch";
import { useMutation } from "@tanstack/react-query";
import { createNewCompany, replaceCompany } from "../../../assets/api";
import { openSuccessDialog } from "../../../utils/ui-components/pop-ups/SuccessDialog";
import SelectWrapper from "../../../utils/ui-components/FormsUI/Select";
import RadioGroupWrapper from "../../../utils/ui-components/FormsUI/RadioGroup";
import { CompanyInterface } from "../types";

const FORM_VALIDATION = Yup.object().shape({
  business_name: Yup.string().trim().required("Business name required"),
  mobile: Yup.string()
    .required("Please enter company contact number")
    .matches(
      /^((0)(?:(11|21|23|24|25|26|27|31|32|33|34|35|36|37|38|41|45|47|51|52|54|55|57|63|65|66|67|81|91)(0|2|3|4|5|7|9)|7(0|1|2|4|5|6|7|8)\d)\d{6},?)+$/,
      "Invalid mobile numbers pattern detected (e.g.., 07xxxxxxx or 011xxxxxxx)"
    ),
  address: Yup.string().notRequired(),
  email: Yup.string().email("Invalid email address").notRequired(),
  isPrepaid: Yup.string()
    .required("Please select account type")
    .test("isPrepaid", "Please select account type", (value) => value === "PREPAID" || value === "POSTPAID"),
  status: Yup.boolean().required("Please select status"),
  is_blacklist_bypass: Yup.string()
    .required("Please select status")
    .test("status", "Please select status", (value) => value === "BYSPASS" || value === "NO_BYPASS"),
  industry: Yup.number()
    .required("Please select Industry")
    .test("industry", "Please select industry type", (value) => value > 0),
  priotiry: Yup.number().required("Priority is required"),
});

function AddOrUpdateCompany({
  initialItem,
  fetchData,
  setOpen,
}: {
  initialItem: CompanyInterface;
  initialData: object;
  fetchData: () => void;
  setOpen: (boolean) => void;
}) {
  const theme: any = useTheme();
  const matchDownSM = useMediaQuery(theme.breakpoints.down("md"));

  const [isLoading, setIsLoading] = useState(false);

  const createCompany = useMutation({
    mutationFn: (values: CompanyInterface) => createNewCompany(values),
  });

  const updateCompany = useMutation({
    mutationFn: (values: CompanyInterface) => replaceCompany(values),
  });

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
              updateCompany.mutate(values, {
                onSuccess: (res) => {
                  if (res.status === 201) {
                    fetchData();
                    setOpen(false);
                    setIsLoading(true);
                    openSuccessDialog("Success", `${values.business_name} has been successfully updated.`);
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
              createCompany.mutate(values, {
                onSuccess: (res) => {
                  if (res.status === 201) {
                    setIsLoading(true);
                    fetchData();
                    setOpen(false);
                    openSuccessDialog("Success", `${values.business_name} has been successfully created.`);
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
                  <Grid item xl={12} xs={12} md={12}>
                    <TextField required label="Business Name" name="business_name" type="text" />
                  </Grid>
                  <Grid item xl={12} xs={12} md={6}>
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
                  <Grid item xl={12} xs={12} md={6}>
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
                  <Grid item xl={12} xs={12} md={12}>
                    <TextField
                      label="Address"
                      name="address"
                      type="text"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <HomeIcon />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xl={8} xs={12} md={8}>
                    <SelectWrapper name="industry" label="Industry" customHandleChange={() => {}} options={[]} />
                  </Grid>
                  <Grid item xl={4} xs={12} sm={12} md={4}>
                    <TextField label="Priotiry" name="priotiry" type="number" />
                  </Grid>
                  <Grid item xs={12}>
                    <RadioGroupWrapper
                      name="isPrepaid"
                      label="Prepaid or Postpaid"
                      radioGroup={[
                        {
                          value: "PREPAID",
                          label: "Prepaid",
                        },
                        {
                          value: "POSTPAID",
                          label: "Postpaid",
                        },
                      ]}
                      disabled={false}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <RadioGroupWrapper
                      name="is_blacklist_bypass"
                      label="Blacklist Bypass"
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
                  <Grid item xl={4} lg={4}>
                    <Switch name="status" label={values.status ? "ACTIVE" : "INACTIVE"} style={{ co: "green" }} />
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

export default AddOrUpdateCompany;
