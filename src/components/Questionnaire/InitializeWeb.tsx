import React, { useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { Formik, Form, Field } from "formik";
import { Grid, Button, TextField, Typography, Alert, useTheme } from "@mui/material";
import AuthCardWrapper from "../Authentication/AuthCardWrapper";
import TextFieldWrapper from "../../utils/ui-components/FormsUI/TextField";
import { dataTagErrorSymbol, useMutation } from "@tanstack/react-query";
import { initiateQuestionnaire } from "../../assets/api";
import { useDispatch } from "react-redux";
import { webInitSuccess } from "../../redux/actions/actions";

const VERIFY_URL = "/api/verify"; // Update to your actual endpoint

const InitializeWeb = () => {
  const { questionnaireId } = useParams<{ questionnaireId: string }>();
  const theme: any = useTheme();

  const [stage, setStage] = useState<"init" | "verify">("init");
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const initiateQuestionnaireMutation = useMutation({
    mutationFn: (values: { questionnaire_id: string; phone_number: string }) => initiateQuestionnaire(values),
  });

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      style={{ minHeight: "100vh", backgroundColor: theme.palette.primary.light }}
    >
      <AuthCardWrapper>
        {stage === "init" ? (
          <Formik
            initialValues={{
              questionnaire_id: questionnaireId || "",
              phone_number: "",
            }}
            onSubmit={async (values, { setSubmitting }) => {
              setError(null);
              initiateQuestionnaireMutation.mutate(values, {
                onSuccess: (res) => {
                  if (res.status === 200) {
                    const { otp_token, ...otherData } = res.data.data;
                    const data = {
                      access_token: otp_token,
                      ...otherData,
                    };
                    console.log(data);
                    dispatch(webInitSuccess(data));
                    setStage("verify");
                  }
                },
              });
              setSubmitting(false);
            }}
          >
            {({ isSubmitting, handleChange, values }) => (
              <Form>
                <Typography variant="h5" gutterBottom>
                  Start Verification
                </Typography>
                <Grid container spacing={2} marginTop={1}>
                  <Grid item xs={12}>
                    <TextFieldWrapper
                      label="Enter Mobile Number"
                      name="phone_number"
                      value={values.phone_number}
                      onChange={handleChange}
                      fullWidth
                      required
                    />
                  </Grid>
                  {error && (
                    <Grid item xs={12}>
                      <Alert severity="error">{error}</Alert>
                    </Grid>
                  )}
                  <Grid item xs={12}>
                    <Button type="submit" variant="contained" color="primary" disabled={isSubmitting}>
                      {isSubmitting ? "Sending..." : "Send OTP"}
                    </Button>
                  </Grid>
                </Grid>
              </Form>
            )}
          </Formik>
        ) : (
          <Formik
            initialValues={{ otp: "" }}
            onSubmit={async (values, { setSubmitting }) => {
              setError(null);
              try {
                const payload: any = {
                  otp: values.otp,
                  questionnaire_id: "68e7a2ae4fcdba6fe36dbde9",
                  phone_number: "+94719593263",
                };
                if (sessionId) payload.session_id = sessionId;
                const res = await axios.post(VERIFY_URL, payload);
                if (res.data.success) {
                  navigate("/final");
                } else {
                  setError(res.data.message || "OTP verification failed.");
                }
              } catch (err: any) {
                setError(err.response?.data?.message || "Network error.");
              }
              setSubmitting(false);
            }}
          >
            {({ isSubmitting, handleChange, values }) => (
              <Form>
                <Typography variant="h5" gutterBottom>
                  Enter OTP
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField label="OTP" name="otp" value={values.otp} onChange={handleChange} fullWidth required />
                  </Grid>
                  {error && (
                    <Grid item xs={12}>
                      <Alert severity="error">{error}</Alert>
                    </Grid>
                  )}
                  <Grid item xs={12} container spacing={1}>
                    <Grid item xs={6}>
                      <Button type="submit" variant="contained" color="primary" disabled={isSubmitting} fullWidth>
                        {isSubmitting ? "Verifying..." : "Verify OTP"}
                      </Button>
                    </Grid>
                    <Grid item xs={6}>
                      <Button
                        type="button"
                        variant="outlined"
                        color="secondary"
                        onClick={() => {
                          setStage("init");
                          setError(null);
                        }}
                        fullWidth
                      >
                        Back
                      </Button>
                    </Grid>
                  </Grid>
                </Grid>
              </Form>
            )}
          </Formik>
        )}
      </AuthCardWrapper>
    </Grid>
  );
};

export default InitializeWeb;
