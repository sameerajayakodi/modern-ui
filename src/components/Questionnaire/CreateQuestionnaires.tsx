import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import LanguageIcon from "@mui/icons-material/Language";
import RefreshIcon from "@mui/icons-material/Refresh";
import SmsIcon from "@mui/icons-material/Sms";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  FormControlLabel,
  Grid,
  Paper,
  Typography,
} from "@mui/material";
import { Form, Formik } from "formik";
import { useNavigate } from "react-router-dom";
import * as Yup from "yup";
import TextFieldWrapper from "../../utils/ui-components/FormsUI/TextField";

interface Props {
  onSubmit?: (values: FormData) => void;
}

interface FormData {
  questionerId: string;
  questionerName: string;
  languages: {
    english: boolean;
    sinhala: boolean;
    tamil: boolean;
  };
  distributionMedium: {
    whatsapp: boolean;
    webPortal: boolean;
    sms: boolean;
  };
  selectedTemplate: string;
}

export const CreateNewQuestionnaires = (props: Props) => {
  const navigate = useNavigate();
  const initialValues: FormData = {
    questionerId: "",
    questionerName: "",
    languages: {
      english: false,
      sinhala: false,
      tamil: false,
    },
    distributionMedium: {
      whatsapp: false,
      webPortal: false,
      sms: false,
    },
    selectedTemplate: "template01",
  };

  // Validation schema
  const validationSchema = Yup.object({
    questionerName: Yup.string().required("Questionnaire name is required"),
    questionerId: Yup.string().required("Questionnaire ID is required"),
  });

  // Handle template selection
  const handleTemplateChange = (templateId: string, setFieldValue: any) => {
    setFieldValue("selectedTemplate", templateId);
  };

  // Handle form submission
  const handleSubmit = (values: FormData) => {
    if (props.onSubmit) {
      props.onSubmit(values);
    }
    console.log("Form submitted:", values);
    navigate("/questionnaires/new-questionnaire-second", { state: values });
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
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ values, setFieldValue, resetForm }) => (
          <Form>
            {/* Questioner ID */}
            <Box mb={3}>
              <Typography variant="subtitle1">Questioner ID</Typography>
              <TextFieldWrapper
                name="questionerId"
                placeholder="AUTO-GENERATED-ID-12345"
                size="small"
              />
              <Typography variant="caption" color="text.secondary">
                * This ID will be automatically generated when you created the
                questionnaire.
              </Typography>
            </Box>

            {/* Questioner Name */}
            <Box mb={3}>
              <Typography variant="subtitle1">Questioner Name</Typography>
              <TextFieldWrapper
                name="questionerName"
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
                            setFieldValue("languages.english", e.target.checked)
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
                            setFieldValue("languages.sinhala", e.target.checked)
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
            </Box>

            {/* Distribution Medium */}
            <Box mb={3}>
              <Typography variant="subtitle1">Distribution Medium</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={values.distributionMedium.whatsapp}
                          onChange={(e) =>
                            setFieldValue(
                              "distributionMedium.whatsapp",
                              e.target.checked
                            )
                          }
                          sx={{ "& .MuiSvgIcon-root": { color: "#6366f1" } }}
                        />
                      }
                      label={
                        <Box sx={{ display: "flex", alignItems: "center" }}>
                          <WhatsAppIcon sx={{ mr: 1, color: "#25D366" }} />
                          Whatsapp
                        </Box>
                      }
                    />
                  </Paper>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={values.distributionMedium.webPortal}
                          onChange={(e) =>
                            setFieldValue(
                              "distributionMedium.webPortal",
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
                <Grid item xs={12} sm={4}>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={values.distributionMedium.sms}
                          onChange={(e) =>
                            setFieldValue(
                              "distributionMedium.sms",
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
              </Grid>
            </Box>

            {/* Template Selection */}
            <Box mb={3}>
              <Typography variant="subtitle1">Template</Typography>
              <Grid container spacing={6}>
                {templates.map((template) => (
                  <Grid item xs={6} sm={3} key={template.id}>
                    <Card
                      sx={{
                        cursor: "pointer",
                        border:
                          values.selectedTemplate === template.id
                            ? `2px solid ${template.color}`
                            : "1px solid #e0e0e0",
                      }}
                      onClick={() =>
                        handleTemplateChange(template.id, setFieldValue)
                      }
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
                            checked={values.selectedTemplate === template.id}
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
            </Box>

            {/* Action Buttons */}
            <Box
              sx={{ display: "flex", justifyContent: "space-between", mt: 4 }}
            >
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={() => resetForm()}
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
                sx={{
                  backgroundColor: "#10b981",
                  "&:hover": { backgroundColor: "#059669" },
                  borderRadius: "5px",
                }}
              >
                Create Questionnaire
              </Button>
            </Box>
          </Form>
        )}
      </Formik>
    </Paper>
  );
};

export default CreateNewQuestionnaires;
