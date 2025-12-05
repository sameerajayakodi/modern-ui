import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import LanguageIcon from "@mui/icons-material/Language";
import PhoneAndroidIcon from "@mui/icons-material/PhoneAndroid";
import RefreshIcon from "@mui/icons-material/Refresh";
import SmsIcon from "@mui/icons-material/Sms";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControlLabel,
  FormHelperText,
  Grid,
  Paper,
  Typography,
} from "@mui/material";
import { Form, Formik } from "formik";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import * as Yup from "yup";
import {
  clearQuestionnaire,
  Language as ReduxLanguage,
  saveQuestionnaireMetadata,
  selectDistributionMediums,
  selectQuestionnaireName,
  selectQuestionsCount,
  selectSupportedLanguages,
  selectTemplate,
  selectEditingId,
} from "../../../redux/slices/questionnaireBuilderSlice";
import TextFieldWrapper from "../../../utils/ui-components/FormsUI/TextField";

interface Props {
  onSubmit?: (values: FormData) => void;
}

interface FormData {
  questionnaire_name: string;
  languages: {
    english: boolean;
    sinhala: boolean;
    tamil: boolean;
  };
  distribution_medium: {
    whatsapp: boolean;
    webPortal: boolean;
    sms: boolean;
    sdk: boolean;
  };
  template: string;
}

interface ProcessedFormData {
  questionnaire_name: string;
  supported_languages: string[];
  distribution_medium: string[];
  template: string;
}

export const CreateNewQuestionnaires = (props: Props) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const questionsCount = useSelector(selectQuestionsCount);
  const reduxQuestionnaireName = useSelector(selectQuestionnaireName);
  const reduxDistributionMediums = useSelector(selectDistributionMediums);
  const reduxTemplate = useSelector(selectTemplate);
  const reduxSupportedLanguages = useSelector(selectSupportedLanguages);
  const editingId = useSelector(selectEditingId);
  const [showContinueDialog, setShowContinueDialog] = useState(false);
  const formikRef = useRef<any>(null);

  // Check for saved questions on component mount, but not if coming from back button or editing
  useEffect(() => {
    const fromBack = (location.state as any)?.fromBack;
    if (questionsCount > 0 && !fromBack && !editingId) {
      setShowContinueDialog(true);
    }
  }, [questionsCount, location.state, editingId]);

  // Clear editing state if entering "New Questionnaire" without editing flag
  useEffect(() => {
    const state = location.state as any;
    const isEditing = state?.isEditing;
    const fromBack = state?.fromBack;

    if (!isEditing && !fromBack && editingId) {
      dispatch(clearQuestionnaire());
    }
  }, [location.state, editingId, dispatch]);

  const handleContinuePrevious = () => {
    setShowContinueDialog(false);
    // Navigate directly to the second step to continue
    navigate("/questionnaires/new-questionnaire-second");
  };

  const handleStartFresh = () => {
    setShowContinueDialog(false);
    // Clear all saved questions from Redux/localStorage
    dispatch(clearQuestionnaire());
    // Reset the form to empty state
    if (formikRef.current) {
      formikRef.current.resetForm({
        values: {
          questionnaire_name: "",
          languages: {
            english: false,
            sinhala: false,
            tamil: false,
          },
          distribution_medium: {
            whatsapp: false,
            webPortal: false,
            sms: false,
            sdk: false,
          },
          template: "template01",
        },
      });
    }
  };

  const handleResetForm = () => {
    // Reset the form to empty values
    if (formikRef.current) {
      formikRef.current.resetForm({
        values: {
          questionnaire_name: "",
          languages: {
            english: false,
            sinhala: false,
            tamil: false,
          },
          distribution_medium: {
            whatsapp: false,
            webPortal: false,
            sms: false,
            sdk: false,
          },
          template: "template01",
        },
      });
    }
  };

  // Load saved metadata from Redux if available
  const initialValues: FormData = {
    questionnaire_name: reduxQuestionnaireName || "",
    languages: {
      english: reduxSupportedLanguages.includes(ReduxLanguage.ENGLISH),
      sinhala: reduxSupportedLanguages.includes(ReduxLanguage.SINHALA),
      tamil: reduxSupportedLanguages.includes(ReduxLanguage.TAMIL),
    },
    distribution_medium: {
      whatsapp: reduxDistributionMediums.includes("WHATSAPP"),
      webPortal: reduxDistributionMediums.includes("WEB"),
      sms: reduxDistributionMediums.includes("SMS"),
      sdk: reduxDistributionMediums.includes("SDK"),
    },
    template: "template01",
  };

  // Validation schema
  const validationSchema = Yup.object({
    questionnaire_name: Yup.string().required("Questionnaire name is required"),
    languages: Yup.object().test(
      "at-least-one-language",
      "At least one language must be selected",
      (value) =>
        (value as FormData["languages"]).english ||
        (value as FormData["languages"]).sinhala ||
        (value as FormData["languages"]).tamil
    ),
    distribution_medium: Yup.object().test(
      "at-least-one-medium",
      "At least one distribution medium must be selected",
      (value) =>
        (value as FormData["distribution_medium"]).whatsapp ||
        (value as FormData["distribution_medium"]).webPortal ||
        (value as FormData["distribution_medium"]).sms ||
        (value as FormData["distribution_medium"]).sdk
    ),
    template: Yup.string().required("Template selection is required"),
  });

  // Handle template selection
  const handleTemplateChange = (templateId: string, setFieldValue: any) => {
    setFieldValue("template", templateId);
  };

  // Process form data to convert to required format
  const processFormData = (values: FormData): ProcessedFormData => {
    // Convert languages object to array format
    const supported_languages: string[] = [];
    if (values.languages.english) supported_languages.push("en");
    if (values.languages.sinhala) supported_languages.push("si");
    if (values.languages.tamil) supported_languages.push("ta");

    // Convert distribution medium object to array format
    const distribution_medium: string[] = [];
    if (values.distribution_medium.whatsapp)
      distribution_medium.push("WHATSAPP");
    if (values.distribution_medium.webPortal) distribution_medium.push("WEB");
    if (values.distribution_medium.sms) distribution_medium.push("SMS");
    if (values.distribution_medium.sdk) distribution_medium.push("SDK");
    

    return {
      questionnaire_name: values.questionnaire_name,
      supported_languages,
      distribution_medium,
      template: values.template,
    };
  };

  // Handle form submission
  const handleSubmit = (values: FormData) => {
    const processedData = processFormData(values);

    // Save questionnaire metadata to Redux (auto-persisted)
    const reduxLanguages: ReduxLanguage[] =
      processedData.supported_languages.map((code) => {
        if (code === "en") return ReduxLanguage.ENGLISH;
        if (code === "si") return ReduxLanguage.SINHALA;
        if (code === "ta") return ReduxLanguage.TAMIL;
        return ReduxLanguage.ENGLISH;
      });

    dispatch(
      saveQuestionnaireMetadata({
        questionnaireName: processedData.questionnaire_name,
        distributionMediums: processedData.distribution_medium,
        template: processedData.template,
        supportedLanguages: reduxLanguages,
      })
    );

    if (props.onSubmit) {
      props.onSubmit(values);
    }

    navigate("/questionnaires/new-questionnaire-second", {
      state: processedData,
    });
  };

  // Templates configuration
  const templates = [
    { id: "template01", color: "#6366f1", label: "Template 01" },
    { id: "template02", color: "#10b981", label: "Template 02" },
    { id: "template03", color: "#6b7280", label: "Template 03" },
    { id: "template04", color: "#9333ea", label: "Template 04" },
  ];

  return (
    <Paper elevation={2} sx={{ p: 4 }}>
      <Formik
        innerRef={formikRef}
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        validateOnMount={true}
        enableReinitialize={true}
      >
        {({ values, setFieldValue, resetForm, errors, touched }) => {
          const hasLanguageError = touched.languages && errors.languages;
          const hasMediumError =
            touched.distribution_medium && errors.distribution_medium;
          const hasTemplateError = touched.template && errors.template;

          // Check if any required field is selected
          const atLeastOneLanguage =
            values.languages.english ||
            values.languages.sinhala ||
            values.languages.tamil;
          const atLeastOneMedium =
            values.distribution_medium.whatsapp ||
            values.distribution_medium.webPortal ||
            values.distribution_medium.sms ||
            values.distribution_medium.sdk;

          // Button should be disabled until all validations pass
          const isFormValid =
            values.questionnaire_name && atLeastOneLanguage && atLeastOneMedium;

          return (
            <Form>
              {/* Questionnaire Name */}
              <Box mb={3}>
                <Typography variant="subtitle1">Questionnaire Name</Typography>
                <TextFieldWrapper
                  name="questionnaire_name"
                  placeholder="Add a brief description of your survey"
                  size="small"
                />
              </Box>

              {/* Language Selection */}
              <Box mb={3}>
                <Typography variant="subtitle1">Language</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <Paper variant="outlined" sx={{ p: 2 }}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={values.languages.english}
                            onChange={(e) =>
                              setFieldValue(
                                "languages.english",
                                e.target.checked
                              )
                            }
                            sx={{ "& .MuiSvgIcon-root": { color: "#6366f1" } }}
                          />
                        }
                        label="English"
                      />
                    </Paper>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Paper variant="outlined" sx={{ p: 2 }}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={values.languages.sinhala}
                            onChange={(e) =>
                              setFieldValue(
                                "languages.sinhala",
                                e.target.checked
                              )
                            }
                            sx={{ "& .MuiSvgIcon-root": { color: "#6366f1" } }}
                          />
                        }
                        label="Sinhala"
                      />
                    </Paper>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Paper variant="outlined" sx={{ p: 2 }}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={values.languages.tamil}
                            onChange={(e) =>
                              setFieldValue("languages.tamil", e.target.checked)
                            }
                            sx={{ "& .MuiSvgIcon-root": { color: "#6366f1" } }}
                          />
                        }
                        label="Tamil"
                      />
                    </Paper>
                  </Grid>
                </Grid>
                {hasLanguageError && (
                  <FormHelperText error>
                    {errors.languages as string}
                  </FormHelperText>
                )}
                {!atLeastOneLanguage && touched.languages && (
                  <FormHelperText error>
                    At least one language must be selected
                  </FormHelperText>
                )}
              </Box>

              {/* Distribution Medium */}
              <Box mb={3}>
                <Typography variant="subtitle1">Distribution Medium</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={3}>
                    <Paper variant="outlined" sx={{ p: 2 }}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={values.distribution_medium.webPortal}
                            onChange={(e) =>
                              setFieldValue(
                                "distribution_medium.webPortal",
                                e.target.checked
                              )
                            }
                            sx={{ "& .MuiSvgIcon-root": { color: "#6366f1" } }}
                          />
                        }
                        label={
                          <Box sx={{ display: "flex", alignItems: "center" }}>
                            <LanguageIcon sx={{ mr: 1, color: "#1976d2" }} />
                            Web Portal
                          </Box>
                        }
                      />
                    </Paper>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Paper variant="outlined" sx={{ p: 2 }}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={values.distribution_medium.sdk}
                            onChange={(e) =>
                              setFieldValue(
                                "distribution_medium.sdk",
                                e.target.checked
                              )
                            }
                            sx={{ "& .MuiSvgIcon-root": { color: "#6366f1" } }}
                          />
                        }
                        label={
                          <Box sx={{ display: "flex", alignItems: "center" }}>
                            <PhoneAndroidIcon sx={{ mr: 1, color: "#f97316" }} />
                            SDK
                          </Box>
                        }
                      />
                    </Paper>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Paper variant="outlined" sx={{ p: 2 }}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={values.distribution_medium.sms}
                            onChange={(e) =>
                              setFieldValue(
                                "distribution_medium.sms",
                                e.target.checked
                              )
                            }
                            sx={{ "& .MuiSvgIcon-root": { color: "#6366f1" } }}
                          />
                        }
                        label={
                          <Box sx={{ display: "flex", alignItems: "center" }}>
                            <SmsIcon sx={{ mr: 1, color: "#9c27b0" }} />
                            SMS
                          </Box>
                        }
                      />
                    </Paper>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Paper variant="outlined" sx={{ p: 2 }}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={values.distribution_medium.whatsapp}
                            onChange={(e) =>
                              setFieldValue(
                                "distribution_medium.whatsapp",
                                e.target.checked
                              )
                            }
                            sx={{ "& .MuiSvgIcon-root": { color: "#6366f1" } }}
                          />
                        }
                        label={
                          <Box sx={{ display: "flex", alignItems: "center" }}>
                            <WhatsAppIcon sx={{ mr: 1, color: "#25D366" }} />
                            WhatsApp
                          </Box>
                        }
                      />
                    </Paper>
                  </Grid>
                </Grid>
                {hasMediumError && (
                  <FormHelperText error>
                    {errors.distribution_medium as string}
                  </FormHelperText>
                )}
                {!atLeastOneMedium && touched.distribution_medium && (
                  <FormHelperText error>
                    At least one distribution medium must be selected
                  </FormHelperText>
                )}
              </Box>

              {/* Template Selection */}
              <Box mb={3}>
                <Typography variant="subtitle1">Template</Typography>
                <Grid container spacing={6}>
                  {templates.map((template) => (
                    <Grid item xs={6} sm={3} key={template.id}>
                      <Card
                        sx={{
                          cursor: "not-allowed",
                          border:
                            template.id === "template01"
                              ? `2px solid ${template.color}`
                              : "1px solid #e0e0e0",
                          opacity: 0.6,
                        }}
                      >
                        <CardContent sx={{ p: 1 }}>
                          <Box
                            sx={{
                              height: 100,
                              backgroundColor: template.color + "20",
                              display: "flex",
                              flexDirection: "column",
                              justifyContent: "space-between",
                              p: 1,
                            }}
                          >
                            {/* Template preview - Lines representing form fields */}
                            <Box
                              sx={{
                                height: 8,
                                width: "80%",
                                backgroundColor: template.color + "80",
                                borderRadius: 1,
                              }}
                            />
                            <Box
                              sx={{
                                height: 8,
                                width: "90%",
                                backgroundColor: template.color + "80",
                                borderRadius: 1,
                              }}
                            />
                            <Box
                              sx={{
                                height: 8,
                                width: "70%",
                                backgroundColor: template.color + "80",
                                borderRadius: 1,
                              }}
                            />
                            <Box
                              sx={{
                                height: 8,
                                width: "85%",
                                backgroundColor: template.color + "80",
                                borderRadius: 1,
                              }}
                            />
                          </Box>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              mt: 1,
                            }}
                          >
                            <Checkbox
                              checked={template.id === "template01"}
                              disabled={true}
                              sx={{
                                "& .MuiSvgIcon-root": { color: template.color },
                              }}
                              size="small"
                            />
                            <Typography variant="body2">
                              {template.label}
                            </Typography>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
                {hasTemplateError && (
                  <FormHelperText error>{errors.template}</FormHelperText>
                )}
              </Box>

              {/* Action Buttons */}
              <Box
                sx={{ display: "flex", justifyContent: "space-between", mt: 4 }}
              >
                <Button
                  variant="outlined"
                  startIcon={<RefreshIcon />}
                  onClick={handleResetForm}
                  sx={{
                    borderRadius: "5px",
                    color: "#383737ff",
                    borderColor: "#d1d5db",
                    "&:hover": { borderColor: "#9ca3af", color: "#666666ff" },
                  }}
                >
                  Reset Form
                </Button>
                <Button
                  startIcon={<CheckCircleOutlineIcon />}
                  variant="contained"
                  type="submit"
                  disabled={!isFormValid}
                  sx={{
                    backgroundColor: "#10b981",
                    "&:hover": { backgroundColor: "#059669" },
                    borderRadius: "5px",
                    "&.Mui-disabled": {
                      backgroundColor: "#94a3b8",
                      color: "#f3f4f6",
                    },
                  }}
                >
                  {editingId ? "Update & Next" : "Next"}
                </Button>
              </Box>
            </Form>
          );
        }}
      </Formik>

      {/* Continue Previous Questionnaire Dialog */}
      <Dialog
        open={showContinueDialog}
        onClose={() => setShowContinueDialog(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 4,
            px: 3,
            py: 2,
          },
        }}
      >
        <Box sx={{ textAlign: "center", pt: 4, pb: 2 }}>
          {/* Icon Circle */}
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: "50%",
              border: "4px solid #8a38f5",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 24px",
              backgroundColor: "#f3e8ff",
            }}
          >
            <Typography
              sx={{
                fontSize: "48px",
                fontWeight: 300,
                color: "#8a38f5",
                lineHeight: 1,
              }}
            >
              ?
            </Typography>
          </Box>

          {/* Title */}
          <Typography
            variant="h5"
            fontWeight={600}
            gutterBottom
            sx={{ color: "#1f2937", mb: 2 }}
          >
            Continue Previous Questionnaire?
          </Typography>

          {/* Description */}
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mb: 3,
              px: 2,
              lineHeight: 1.6,
              fontSize: "0.95rem",
            }}
          >
            You have{" "}
            <Box
              component="span"
              sx={{
                fontWeight: 600,
                color: "#8a38f5",
              }}
            >
              {questionsCount} question{questionsCount !== 1 ? "s" : ""}
            </Box>{" "}
            saved from a previous session. Would you like to continue building
            that questionnaire or start a new one?
          </Typography>
        </Box>

        {/* Actions */}
        <DialogActions
          sx={{
            px: 3,
            pb: 3,
            pt: 0,
            gap: 2,
            justifyContent: "center",
          }}
        >
          <Button
            variant="contained"
            onClick={handleStartFresh}
            sx={{
              borderRadius: 1.5,
              textTransform: "none",
              px: 4,
              py: 1.25,
              fontSize: "0.95rem",
              fontWeight: 500,
              backgroundColor: "#9ca3af",
              color: "#fff",
              minWidth: 130,
              "&:hover": {
                backgroundColor: "#6b7280",
              },
            }}
          >
            Start Fresh
          </Button>
          <Button
            variant="contained"
            onClick={handleContinuePrevious}
            autoFocus
            sx={{
              borderRadius: 1.5,
              textTransform: "none",
              px: 4,
              py: 1.25,
              fontSize: "0.95rem",
              fontWeight: 500,
              backgroundColor: "#8a38f5",
              color: "#fff",
              minWidth: 130,
              "&:hover": {
                backgroundColor: "#7c2fd6",
              },
            }}
          >
            Continue ({questionsCount})
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default CreateNewQuestionnaires;
