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
  FormHelperText,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Typography,
} from "@mui/material";
import { FieldArray, Form, Formik, getIn } from "formik";
import { useState } from "react";
import * as Yup from "yup";
import TextFieldWrapper from "../../../utils/ui-components/FormsUI/TextField";

interface QuestionFormData {
  questionIdentifier?: string;
  questionType: string;
  questionTitle: {
    english: string;
    sinhala: string;
    tamil: string;
  };
  isRequired: boolean;
  language: string;
  answerOptions: {
    text: {
      english: string;
      sinhala: string;
      tamil: string;
    };
    code: string;
  }[];
  minValue?: number;
  maxValue?: number;
  allowMultiple?: boolean;
  fileTypes?: string[];
  // Controls whether identifier is required
  requireIdentifier?: boolean;
}

enum Language {
  ENGLISH = "english",
  SINHALA = "sinhala",
  TAMIL = "tamil",
}

interface AddNewQuestionProps {
  onQuestionAdded?: (question: QuestionFormData) => void;
}

const AddNewQuestion = ({ onQuestionAdded }: AddNewQuestionProps) => {
  const [activeLanguage, setActiveLanguage] = useState<Language>(
    Language.ENGLISH
  );

  const initialValues: QuestionFormData = {
    questionIdentifier: "",
    questionType: "",
    questionTitle: {
      english: "",
      sinhala: "",
      tamil: "",
    },
    isRequired: false,
    language: "english",
    answerOptions: [],
    minValue: undefined,
    maxValue: undefined,
    allowMultiple: false,
    fileTypes: [],
    requireIdentifier: true, // default required
  };

  // Validation schema with conditional identifier requirement
  const validationSchema = Yup.object({
    requireIdentifier: Yup.boolean(),
    questionIdentifier: Yup.string().when("requireIdentifier", {
      is: true,
      then: (schema) => schema.required("Question identifier is required"),
      otherwise: (schema) =>
        schema
          .transform((v) => (typeof v === "string" ? v.trim() : v))
          .nullable(), // optional when not required
    }),
    questionType: Yup.string().required("Please select a question type"),
    questionTitle: Yup.object().shape({
      english: Yup.string().required("Question title in English is required"),
      sinhala: Yup.string().required("Question title in Sinhala is required"),
      tamil: Yup.string().required("Question title in Tamil is required"),
    }),
    answerOptions: Yup.array().when("questionType", {
      is: (type: string) => ["dropdown", "checkboxes", "radio"].includes(type),
      then: (schema) =>
        schema
          .of(
            Yup.object().shape({
              text: Yup.object().shape({
                english: Yup.string().required(
                  "Option text in English is required"
                ),
                sinhala: Yup.string().required(
                  "Option text in Sinhala is required"
                ),
                tamil: Yup.string().required(
                  "Option text in Tamil is required"
                ),
              }),
              code: Yup.string().required("Option code is required"),
            })
          )
          .min(1, "At least one answer option is required"),
    }),
    minValue: Yup.number().when("questionType", {
      is: "number",
      then: (schema) => schema.nullable(),
    }),
    maxValue: Yup.number().when("questionType", {
      is: "number",
      then: (schema) =>
        schema
          .nullable()
          .moreThan(
            Yup.ref("minValue"),
            "Max value must be greater than min value"
          ),
    }),
  });

  // Handle form submission
  const handleSubmit = (values: QuestionFormData, { resetForm }: any) => {
    const { requireIdentifier, ...rest } = values;

    // If identifier is optional and empty, omit it from the payload
    const trimmedIdentifier = rest.questionIdentifier?.trim();
    const questionIdentifier = requireIdentifier
      ? trimmedIdentifier
      : trimmedIdentifier || undefined;

    const finalFormData = {
      ...rest,
      questionIdentifier,
      // We keep all fields in the payload to make it easier to convert in the parent component
    };

    console.log("Question form submitted:", finalFormData);

    // Send the new question to the parent component
    if (onQuestionAdded) {
      onQuestionAdded(finalFormData);
    }

    resetForm();
  };

  // Available question types
  const questionTypes = [
    { value: "text", label: "Text Input" },
    { value: "dropdown", label: "Drop Down" },
    { value: "checkboxes", label: "Checkboxes" },
    { value: "date", label: "Date" },
    { value: "fileUpload", label: "File Upload" },
    { value: "radio", label: "Radio Buttons" },
    { value: "time", label: "Time" },
    { value: "number", label: "Number" },
  ];

  // Available file types for file upload question
  const availableFileTypes = [
    { value: "image/*", label: "Images" },
    { value: "application/pdf", label: "PDF" },
    {
      value:
        "application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      label: "Word Documents",
    },
    {
      value:
        "application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      label: "Excel Documents",
    },
    { value: "text/plain", label: "Text Files" },
  ];

  return (
    <Grid sx={{ fontFamily: "inter" }}>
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
                color: "black",
                textTransform: "none",
                borderRadius: "8px 0 0 8px",
                fontWeight: 600,
                px: 3,
                fontSize: "1rem",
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
                fontSize: "1rem",
                fontWeight: 600,
                px: 3,
                color: "black",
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
                color: "black",
                fontSize: "1rem",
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
          validateOnMount
        >
          {({
            values,
            setFieldValue,
            errors,
            touched,
            isValid,
            submitCount,
          }) => {
            const allLanguageTitlesFilled =
              values.questionTitle.english.trim() !== "" &&
              values.questionTitle.sinhala.trim() !== "" &&
              values.questionTitle.tamil.trim() !== "";

            const anyTitleTouched =
              !!getIn(touched, "questionTitle.english") ||
              !!getIn(touched, "questionTitle.sinhala") ||
              !!getIn(touched, "questionTitle.tamil");

            const showAllLangsError =
              !allLanguageTitlesFilled && (anyTitleTouched || submitCount > 0);

            const titleFieldTouched = !!getIn(
              touched,
              `questionTitle.${activeLanguage}`
            );
            const titleFieldError = getIn(
              errors,
              `questionTitle.${activeLanguage}`
            );

            const identifierTouched = !!getIn(touched, "questionIdentifier");
            const identifierError = getIn(errors, "questionIdentifier");

            return (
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
                        checked={!!values.requireIdentifier}
                        onChange={(e) =>
                          setFieldValue("requireIdentifier", e.target.checked)
                        }
                        size="small"
                        sx={{
                          color: "#8b5cf6",
                          "&.Mui-checked": { color: "#8b5cf6" },
                          padding: 0,
                        }}
                      />
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ ml: 1 }}
                      >
                        Required
                      </Typography>
                    </Box>
                  </Box>
                  <TextFieldWrapper
                    name="questionIdentifier"
                    placeholder={
                      values.requireIdentifier
                        ? "Type identifier here"
                        : "Type identifier here (optional)"
                    }
                    fullWidth
                    size="small"
                    error={Boolean(
                      values.requireIdentifier &&
                        identifierTouched &&
                        identifierError
                    )}
                    helperText={
                      values.requireIdentifier
                        ? identifierTouched && identifierError
                        : "Optional"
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
                    error={touched.questionType && Boolean(errors.questionType)}
                    helperText={touched.questionType && errors.questionType}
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
                    name={`questionTitle.${activeLanguage}`}
                    placeholder={`Type your question here in ${activeLanguage}`}
                    fullWidth
                    size="small"
                    error={Boolean(titleFieldTouched && titleFieldError)}
                    helperText={titleFieldTouched && titleFieldError}
                  />
                  {showAllLangsError && (
                    <FormHelperText error sx={{ mt: 0.5 }}>
                      Please fill all languages
                    </FormHelperText>
                  )}
                </Box>

                {/* Number Question Specific Options */}
                {values.questionType === "number" && (
                  <Box mb={2}>
                    <Typography variant="body1" fontWeight={500} sx={{ mb: 1 }}>
                      Number Range (Optional)
                    </Typography>
                    <Box sx={{ display: "flex", gap: 2 }}>
                      <TextFieldWrapper
                        name="minValue"
                        label="Min Value"
                        type="number"
                        fullWidth
                        size="small"
                        error={touched.minValue && Boolean(errors.minValue)}
                        helperText={touched.minValue && errors.minValue}
                      />
                      <TextFieldWrapper
                        name="maxValue"
                        label="Max Value"
                        type="number"
                        fullWidth
                        size="small"
                        error={touched.maxValue && Boolean(errors.maxValue)}
                        helperText={touched.maxValue && errors.maxValue}
                      />
                    </Box>
                  </Box>
                )}

                {/* File Upload Options */}
                {values.questionType === "fileUpload" && (
                  <Box mb={2}>
                    <Typography variant="body1" fontWeight={500} sx={{ mb: 1 }}>
                      File Upload Options
                    </Typography>

                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={values.allowMultiple}
                          onChange={(e) =>
                            setFieldValue("allowMultiple", e.target.checked)
                          }
                          sx={{
                            color: "#8b5cf6",
                            "&.Mui-checked": { color: "#8b5cf6" },
                          }}
                        />
                      }
                      label="Allow multiple files"
                    />

                    <Typography variant="body2" sx={{ mt: 1, mb: 0.5 }}>
                      Accepted File Types
                    </Typography>
                    {availableFileTypes.map((type) => (
                      <FormControlLabel
                        key={type.value}
                        control={
                          <Checkbox
                            checked={values.fileTypes?.includes(type.value)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFieldValue("fileTypes", [
                                  ...(values.fileTypes || []),
                                  type.value,
                                ]);
                              } else {
                                setFieldValue(
                                  "fileTypes",
                                  values.fileTypes?.filter(
                                    (t) => t !== type.value
                                  ) || []
                                );
                              }
                            }}
                            sx={{
                              color: "#8b5cf6",
                              "&.Mui-checked": { color: "#8b5cf6" },
                            }}
                          />
                        }
                        label={type.label}
                      />
                    ))}
                  </Box>
                )}

                {/* Answer Options */}
                {(values.questionType === "dropdown" ||
                  values.questionType === "checkboxes" ||
                  values.questionType === "radio") && (
                  <Box mb={2}>
                    <Typography
                      variant="body1"
                      fontWeight={500}
                      sx={{ mb: 0.5 }}
                    >
                      Answer Options
                    </Typography>

                    {touched.answerOptions &&
                      typeof errors.answerOptions === "string" && (
                        <FormHelperText error>
                          {errors.answerOptions}
                        </FormHelperText>
                      )}

                    <FieldArray name="answerOptions">
                      {({ push, remove }) => (
                        <>
                          {values.answerOptions.map((option, index) => (
                            <Box
                              key={index}
                              sx={{ mb: 1, display: "flex", gap: 1 }}
                            >
                              <TextFieldWrapper
                                name={`answerOptions[${index}].text.${activeLanguage}`}
                                placeholder={`Option text in ${activeLanguage}`}
                                fullWidth
                                size="small"
                              />
                              <TextFieldWrapper
                                name={`answerOptions[${index}].code`}
                                placeholder="A1"
                                size="small"
                                sx={{ width: "60px" }}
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
                                text: {
                                  english: "",
                                  sinhala: "",
                                  tamil: "",
                                },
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

                {/* Required checkbox for the question itself */}
                <Box mb={3}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        name="isRequired"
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
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mt: 2,
                  }}
                >
                  <Button
                    variant="contained"
                    type="submit"
                    disabled={!isValid}
                    sx={{
                      backgroundColor: !isValid ? "#A7F3D0" : "#10b981",
                      color: "white",
                      "&:hover": {
                        backgroundColor: !isValid ? "#A7F3D0" : "#059669",
                      },
                      borderRadius: "5px",
                      flexGrow: 1,
                      mr: 1,
                      textTransform: "none",
                      cursor: !isValid ? "not-allowed" : "pointer",
                    }}
                    startIcon={<CheckCircleIcon />}
                  >
                    Add Question
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => {
                      // Clear the form by resetting to initial values
                      setFieldValue("questionIdentifier", "");
                      setFieldValue("questionType", "");
                      setFieldValue("questionTitle", {
                        english: "",
                        sinhala: "",
                        tamil: "",
                      });
                      setFieldValue("isRequired", false);
                      setFieldValue("answerOptions", []);
                      setFieldValue("minValue", undefined);
                      setFieldValue("maxValue", undefined);
                      setFieldValue("fileTypes", []);
                      setFieldValue("allowMultiple", false);
                      setFieldValue("requireIdentifier", true);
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
            );
          }}
        </Formik>
      </Paper>
    </Grid>
  );
};

export default AddNewQuestion;
