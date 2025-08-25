import { useTheme } from "@emotion/react";
import { gridSpacing } from "../../../store/constants";
import { Box, Grid, Typography, Button, TextField, CircularProgress } from "@mui/material";
import LocationOnIcon from "@mui/icons-material/LocationOn";

import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { SET_BREADCRUMBS, SET_PAGEHEADER } from "../../../redux/actions/actions";
import { Form, Formik } from "formik";
import * as Yup from "yup";

import PageHeaders from "../../../utils/ui-components/PageHeaders";
import { openSnackBar } from "../../../utils/ui-components/CustomSnackBar";

import { sendLocationRequest } from "../../../assets/api";

function LocationTracker() {
  const theme: any = useTheme();
  const dispatch = useDispatch();
  const [captureButtonPressed, setCaptureButtonPressed] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0); // Scroll to top when component mounts
  }, []);

  useEffect(() => {
    dispatch({
      type: SET_PAGEHEADER,
      payload: "Location Tracker",
    });
    dispatch({
      type: SET_BREADCRUMBS,
      payload: [
        {
          name: "Home",
          path: "/",
          bold: true,
          state: null,
        },
        {
          name: `Location Management`,
          path: null,
          bold: false,
          state: null,
        },
        {
          name: `Location Tracker`,
          path: null,
          bold: false,
          state: null,
        },
      ],
    });
  }, []);

  // Validation Schema
  const phoneSchema = Yup.object().shape({
    phone: Yup.string()
      .matches(/^(07\d{8}|947\d{8}|7\d{8})$/, "Invalid mobile numbers pattern detected")
      .required("Phone number is required"),
  });

  const handleSubmitPhone = async (values: { phone: string }) => {
    setCaptureButtonPressed(true);
    try {
      const response = await sendLocationRequest(values);
      if (response.status === 201) {
        openSnackBar("Location link sent successfully", "success", 3000);
      }
    } catch (error) {
      openSnackBar(String(error), "error", 3000);
    } finally {
      setCaptureButtonPressed(false);
    }
  };

  return (
    <Grid container rowSpacing={gridSpacing} columnSpacing={1} justifyContent={"left"}>
      {/* <Grid item md={12} xs={12} alignItems={"left"}>
        <PageHeaders HeaderIcon={<LocationOnIcon />} headerTitle={"Location Tracker"} />
      </Grid> */}

      <Grid item xs={3} mx={2.5} minWidth={250}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignContent: "flex-start",
            bgcolor: theme.palette.background.paper,
            borderRadius: "1",
            boxShadow: "1",
          }}
        >
          <Box
            sx={{
              width: "100%",
              bgcolor: theme.palette.primary.light,
            }}
          >
            <Typography variant="subtitle1" color="primary" mx={3} my={1}>
              Send Location Link
            </Typography>
          </Box>

          <Formik
            initialValues={{ phone: "" }}
            validationSchema={phoneSchema}
            onSubmit={(values) => {
              handleSubmitPhone(values);
              // Reset the form after submission
              values.phone = "";
            }}
          >
            {({ errors, touched, handleChange, handleBlur, values }) => (
              <Form>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    width: "100%",
                    height: "100%",
                    marginTop: 1,
                  }}
                >
                  <Typography variant="body2" mb={1} mx={2}>
                    Phone Number
                  </Typography>

                  <TextField
                    name="phone"
                    placeholder="947XXXXXXXX"
                    variant="outlined"
                    size="small"
                    value={values.phone}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.phone && Boolean(errors.phone)}
                    helperText={touched.phone && errors.phone}
                    sx={{ mb: 2, mx: 2 }}
                  />

                  <Box alignSelf={"flex-end"} sx={{ mr: 2, mb: 2 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={captureButtonPressed}
                      sx={{ ...theme.typography.button }}
                      startIcon={captureButtonPressed ? <CircularProgress color="inherit" size={15} /> : null}
                    >
                      Capture Customer Location
                    </Button>
                  </Box>
                </Box>
              </Form>
            )}
          </Formik>
        </Box>
      </Grid>
    </Grid>
  );
}

export default LocationTracker;
