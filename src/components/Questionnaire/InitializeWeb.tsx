import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Formik, Form } from "formik";
import {
  Grid,
  Button,
  TextField,
  Typography,
  Alert,
  useTheme,
  CircularProgress,
} from "@mui/material";
import AuthCardWrapper from "../Authentication/AuthCardWrapper";
import TextFieldWrapper from "../../utils/ui-components/FormsUI/TextField";
import { useMutation } from "@tanstack/react-query";
import { initiateQuestionnaire, verifyWebOtp } from "../../assets/api";
import { useDispatch } from "react-redux";
import { webInitSuccess } from "../../redux/actions/actions";

const InitializeWeb = () => {
  const { questionnaireId } = useParams<{ questionnaireId: string }>();
  const theme: any = useTheme();

  // Clean questionnaireId by removing any leading colon
  const cleanQuestionnaireId = questionnaireId?.startsWith(":")
    ? questionnaireId.substring(1)
    : questionnaireId || "6916e442271775ae286fb628";

  const [stage, setStage] = useState<"init" | "verify">("init");
  const [error, setError] = useState<string | null>(null);
  const [otpToken, setOtpToken] = useState<string | null>(null);
  const [otpExpiresAt, setOtpExpiresAt] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const initiateQuestionnaireMutation = useMutation({
    mutationFn: (values: { questionnaire_id: string; phone_number: string }) =>
      initiateQuestionnaire(values),
  });

  const verifyOtpMutation = useMutation({
    mutationFn: ({ otpCode, token }: { otpCode: string; token: string }) =>
      verifyWebOtp(otpCode, token),
  });

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      style={{
        minHeight: "100vh",
        backgroundColor: theme.palette.primary.light,
      }}
    >
      <AuthCardWrapper>
        {stage === "init" ? (
          <Formik
            initialValues={{
              questionnaire_id: cleanQuestionnaireId,
              phone_number: "",
            }}
            onSubmit={async (values, { setSubmitting }) => {
              setError(null);
              setPhoneNumber(values.phone_number);
              initiateQuestionnaireMutation.mutate(values, {
                onSuccess: (res) => {
                  if (res.status === 200) {
                    const responseData = res.data.data;

                    // Check if OTP verification is required
                    if (responseData.requires_verification) {
                      setOtpToken(responseData.otp_token);
                      setOtpExpiresAt(responseData.otp_expires_at);
                      setStage("verify");
                    } else {
                      // If no verification needed, load data and navigate
                      dispatch(webInitSuccess(responseData));
                      navigate(`/forms/init/${cleanQuestionnaireId}`);
                    }
                  }
                },
                onError: (error: any) => {
                  setError(
                    error?.response?.data?.comment ||
                      error?.message ||
                      "Failed to initialize questionnaire"
                  );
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
                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      disabled={isSubmitting}
                      fullWidth
                    >
                      {isSubmitting ? "Initializing..." : "Continue"}
                    </Button>
                  </Grid>
                </Grid>
              </Form>
            )}
          </Formik>
        ) : (
          <Formik
            initialValues={{ otp_code: "" }}
            onSubmit={async (values, { setSubmitting }) => {
              setError(null);

              if (!otpToken) {
                setError("OTP token is missing. Please restart the process.");
                setSubmitting(false);
                return;
              }

              verifyOtpMutation.mutate(
                { otpCode: values.otp_code, token: otpToken },
                {
                  onSuccess: (res) => {
                    if (res.status === 200) {
                      // OTP verified successfully, navigate to questionnaire
                      const responseData = res.data.data;
                      localStorage.setItem(
                        "session_token",
                        responseData.session_token
                      );
                      dispatch(webInitSuccess(responseData));
                      navigate(`/forms/init/${cleanQuestionnaireId}`);
                    }
                  },
                  onError: (error: any) => {
                    setError(
                      error?.response?.data?.comment ||
                        error?.message ||
                        "OTP verification failed. Please try again."
                    );
                  },
                }
              );
              setSubmitting(false);
            }}
          >
            {({ isSubmitting, handleChange, values }) => (
              <Form>
                <Typography variant="h5" gutterBottom>
                  Enter OTP
                </Typography>
                <Typography variant="body2" color="textSecondary" gutterBottom>
                  Please check your phone for the verification code.
                </Typography>
                {otpExpiresAt && (
                  <Typography
                    variant="caption"
                    color="textSecondary"
                    gutterBottom
                  >
                    OTP expires at:{" "}
                    {new Date(otpExpiresAt).toLocaleTimeString()}
                  </Typography>
                )}
                <Grid container spacing={2} marginTop={1}>
                  <Grid item xs={12}>
                    <TextField
                      label="Enter OTP Code"
                      name="otp_code"
                      value={values.otp_code}
                      onChange={handleChange}
                      fullWidth
                      required
                      inputProps={{ maxLength: 6 }}
                      placeholder="Enter 6-digit code"
                    />
                  </Grid>
                  {error && (
                    <Grid item xs={12}>
                      <Alert severity="error">{error}</Alert>
                    </Grid>
                  )}
                  {verifyOtpMutation.isPending && (
                    <Grid item xs={12} textAlign="center">
                      <CircularProgress size={24} />
                    </Grid>
                  )}
                  <Grid item xs={12} container spacing={1}>
                    <Grid item xs={6}>
                      <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                        disabled={isSubmitting || verifyOtpMutation.isPending}
                        fullWidth
                      >
                        {isSubmitting || verifyOtpMutation.isPending
                          ? "Verifying..."
                          : "Verify OTP"}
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
                          setOtpToken(null);
                          setOtpExpiresAt(null);
                        }}
                        fullWidth
                        disabled={verifyOtpMutation.isPending}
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
