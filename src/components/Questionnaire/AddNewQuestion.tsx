import AddIcon from "@mui/icons-material/Add";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import SettingsIcon from "@mui/icons-material/Settings";
import {
  Box,
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Typography,
} from "@mui/material";
import { FieldArray, Form, Formik } from "formik";
import { useState } from "react";
import * as Yup from "yup";
import TextFieldWrapper from "../../utils/ui-components/FormsUI/TextField";

interface QuestionFormData {
  questionIdentifier: string;
  questionType: string;
  questionTitle: string;
  isRequired: boolean;
  language: string;
  answerOptions: {
    text: string;
    code: string;
  }[];
}

enum Language {
  ENGLISH = "english",
  SINHALA = "sinhala",
  TAMIL = "tamil",
}

const AddNewQuestion = () => {
  const [activeLanguage, setActiveLanguage] = useState<Language>(
    Language.ENGLISH
  );
  const initialValues: QuestionFormData = {
    questionIdentifier: "",
    questionType: "",
    questionTitle: "",
    isRequired: false,
    language: "english",
    answerOptions: [],
  };

  // Validation schema
  const validationSchema = Yup.object({
    questionIdentifier: Yup.string().required(
      "Question identifier is required"
    ),
    questionType: Yup.string().required("Please select a question type"),
    questionTitle: Yup.string().required("Question title is required"),
  });

  // Handle form submission
  const handleSubmit = (values: QuestionFormData, { resetForm }: any) => {
    console.log("Question form submitted:", values);
    resetForm();
  };

  // Available question types
  const questionTypes = [
    { value: "text", label: "Text Input" },
    { value: "multipleChoice", label: "Multiple Choice" },
    { value: "dropdown", label: "Drop Down" },
    { value: "checkboxes", label: "Checkboxes" },
    { value: "rating", label: "Rating" },
    { value: "date", label: "Date" },
  ];

  return (
    <Grid>
      <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 3,
          }}
        >
          <Typography variant="h5">Add New Question</Typography>
          <SettingsIcon sx={{ color: "#666" }} />
        </Box>

        {/* Language Navigation Buttons */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            mb: 4,
          }}
        >
          <Box
            role="tablist"
            aria-label="language buttons"
            sx={{
              display: "flex",
              borderRadius: 1,
              overflow: "hidden",
            }}
          >
            <Button
              role="tab"
              onClick={() => setActiveLanguage(Language.ENGLISH)}
              sx={{
                textTransform: "none",
                borderRadius: "8px 0 0 8px",
                fontWeight: 600,
                px: 3,
                py: 1.4,
                fontSize: "0.9rem",
                border: "1px solid",
                borderColor: "divider",
                backgroundColor:
                  activeLanguage === Language.ENGLISH ? "#6366f120" : "inherit",
              }}
            >
              English
            </Button>
            <Button
              onClick={() => setActiveLanguage(Language.SINHALA)}
              role="tab"
              value="SINHALA"
              sx={{
                backgroundColor:
                  activeLanguage === Language.SINHALA ? "#6366f120" : "inherit",
                textTransform: "none",
                fontSize: "0.9rem",
                fontWeight: 600,
                px: 3,
                py: 1.4,
                borderRadius: 0,
                border: "1px solid",
                borderColor: "divider",
                ml: "-1px",
              }}
            >
              සිංහල
            </Button>
            <Button
              onClick={() => setActiveLanguage(Language.TAMIL)}
              role="tab"
              value="TAMIL"
              sx={{
                backgroundColor:
                  activeLanguage === Language.TAMIL ? "#6366f120" : "inherit",
                textTransform: "none",
                borderRadius: "0 8px 8px 0",
                fontWeight: 600,
                px: 3,
                py: 1.4,
                fontSize: "0.9rem",
                border: "1px solid",
                borderColor: "divider",
                ml: "-1px",
              }}
            >
              தமிழ்
            </Button>
          </Box>
        </Box>

        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ values, setFieldValue }) => (
            <Form>
              {/* Question Identifier */}
              <Box mb={2}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 0.5,
                  }}
                >
                  <Typography variant="body1" fontWeight={500}>
                    Question Identifier
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      p: 0.5,
                    }}
                  >
                    <Checkbox
                      checked={true}
                      disabled
                      size="small"
                      sx={{
                        color: "#8b5cf6",
                        "&.Mui-checked": { color: "#8b5cf6" },
                        padding: 0,
                      }}
                    />
                    <Typography variant="caption" color="text.secondary">
                      Required
                    </Typography>
                  </Box>
                </Box>
                <TextFieldWrapper
                  name="questionIdentifier"
                  placeholder="Type identifier here"
                  fullWidth
                  size="small"
                  value={values.questionIdentifier}
                  onChange={(e: any) =>
                    setFieldValue("questionIdentifier", e.target.value)
                  }
                />
              </Box>

              {/* Question Type */}
              <Box mb={2}>
                <Typography variant="body1" fontWeight={500} sx={{ mb: 0.5 }}>
                  Question Type
                </Typography>
                <TextFieldWrapper
                  name="questionType"
                  placeholder="Select an option"
                  fullWidth
                  select
                  size="small"
                  value={values.questionType}
                  onChange={(e: any) =>
                    setFieldValue("questionType", e.target.value)
                  }
                >
                  {questionTypes.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextFieldWrapper>
              </Box>

              {/* Question Title */}
              <Box mb={3}>
                <Typography variant="body1" fontWeight={500} sx={{ mb: 0.5 }}>
                  Question Title
                </Typography>
                <TextFieldWrapper
                  name="questionTitle"
                  placeholder="Type your question here"
                  fullWidth
                  size="small"
                  value={values.questionTitle}
                  onChange={(e: any) =>
                    setFieldValue("questionTitle", e.target.value)
                  }
                />
              </Box>

              {/* Answer Options */}
              {(values.questionType === "dropdown" ||
                values.questionType === "multipleChoice" ||
                values.questionType === "checkboxes") && (
                <Box mb={2}>
                  <Typography variant="body1" fontWeight={500} sx={{ mb: 0.5 }}>
                    Answer Options
                  </Typography>

                  <FieldArray name="answerOptions">
                    {({ push, remove }) => (
                      <>
                        {values.answerOptions.map((option, index) => (
                          <Box
                            key={index}
                            sx={{ mb: 1, display: "flex", gap: 1 }}
                          >
                            <TextFieldWrapper
                              name={`answerOptions[${index}].text`}
                              placeholder="Option text"
                              fullWidth
                              size="small"
                              value={option.text}
                              onChange={(e: any) =>
                                setFieldValue(
                                  `answerOptions[${index}].text`,
                                  e.target.value
                                )
                              }
                            />
                            <TextFieldWrapper
                              name={`answerOptions[${index}].code`}
                              placeholder="A1"
                              size="small"
                              sx={{ width: "60px" }}
                              value={option.code}
                              onChange={(e: any) =>
                                setFieldValue(
                                  `answerOptions[${index}].code`,
                                  e.target.value
                                )
                              }
                            />
                            <IconButton
                              onClick={() => remove(index)}
                              size="small"
                              sx={{ color: "#f44336" }}
                            >
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        ))}

                        <Button
                          fullWidth
                          variant="outlined"
                          startIcon={<AddIcon />}
                          onClick={() =>
                            push({
                              text: "",
                              code: `A${values.answerOptions.length + 1}`,
                            })
                          }
                          sx={{
                            mt: 1,
                            borderColor: "#e1d4fe",
                            backgroundColor: "#f5f0ff",
                            color: "#8b5cf6",
                            "&:hover": {
                              borderColor: "#d4c5fe",
                              backgroundColor: "#ebe4ff",
                            },
                            textTransform: "none",
                          }}
                        >
                          Add Option
                        </Button>
                      </>
                    )}
                  </FieldArray>

                  {values.answerOptions.length > 0 && (
                    <Divider sx={{ my: 2, borderStyle: "dashed" }} />
                  )}
                </Box>
              )}

              {/* Required checkbox */}
              <Box mb={3}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={values.isRequired}
                      onChange={(e) =>
                        setFieldValue("isRequired", e.target.checked)
                      }
                      sx={{
                        color: "#8b5cf6",
                        "&.Mui-checked": { color: "#8b5cf6" },
                      }}
                    />
                  }
                  label="Make this question required"
                />
              </Box>

              {/* Action Buttons */}
              <Box
                sx={{ display: "flex", justifyContent: "space-between", mt: 2 }}
              >
                <Button
                  variant="contained"
                  type="submit"
                  sx={{
                    backgroundColor: "#10b981",
                    color: "white",
                    "&:hover": { backgroundColor: "#059669" },
                    borderRadius: "5px",
                    flexGrow: 1,
                    mr: 1,
                    textTransform: "none",
                  }}
                  startIcon={<CheckCircleIcon />}
                >
                  Add Question
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => {
                    setFieldValue("questionIdentifier", "");
                    setFieldValue("questionType", "");
                    setFieldValue("questionTitle", "");
                    setFieldValue("isRequired", false);
                    setFieldValue("answerOptions", []);
                  }}
                  sx={{
                    borderRadius: "5px",
                    color: "#4b5563",
                    borderColor: "#e5e7eb",
                    "&:hover": { borderColor: "#d1d5db" },
                    textTransform: "none",
                  }}
                >
                  Clear
                </Button>
              </Box>
            </Form>
          )}
        </Formik>
      </Paper>
    </Grid>
  );
};

export default AddNewQuestion;
