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
import LanguageTabs from "../LanguageTabs";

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
  requireIdentifier?: boolean;
}

enum Language {
  ENGLISH = "english",
  SINHALA = "sinhala",
  TAMIL = "tamil",
}

// Language display names
const LANGUAGE_DISPLAY_NAMES: Record<Language, string> = {
  [Language.ENGLISH]: "English",
  [Language.SINHALA]: "සිංහල",
  [Language.TAMIL]: "தமிழ்",
};

interface AddNewQuestionProps {
  onQuestionAdded?: (question: QuestionFormData) => void;
  supportedLanguages?: Language[];
  activeLanguage?: Language;
  onLanguageChange?: (language: Language) => void;
}

const AddNewQuestion = ({
  onQuestionAdded,
  supportedLanguages = [Language.ENGLISH, Language.SINHALA, Language.TAMIL],
  activeLanguage: parentActiveLanguage,
  onLanguageChange,
}: AddNewQuestionProps) => {
  // Use the parent's active language if provided, otherwise use our own state
  const [localActiveLanguage, setLocalActiveLanguage] = useState<Language>(
    Language.ENGLISH
  );

  // Determine which active language to use - parent's or local
  const activeLanguage = parentActiveLanguage || localActiveLanguage;

  // Handle language change
  const handleLanguageChange = (value: string) => {
    const lang = value as Language;
    if (onLanguageChange) {
      onLanguageChange(lang);
    } else {
      setLocalActiveLanguage(lang);
    }
  };

  // Generate language options based on supported languages
  const languageOptions = supportedLanguages.map((lang) => ({
    label: LANGUAGE_DISPLAY_NAMES[lang],
    value: lang,
  }));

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
    requireIdentifier: true, // default required
  };

  // Generate dynamic validation schema based on supported languages
  const generateValidationSchema = () => {
    const titleShape: Record<string, any> = {};
    supportedLanguages.forEach((lang) => {
      titleShape[lang] = Yup.string().required(
        `Question title in ${LANGUAGE_DISPLAY_NAMES[lang]} is required`
      );
    });

    const optionTextShape: Record<string, any> = {};
    supportedLanguages.forEach((lang) => {
      optionTextShape[lang] = Yup.string().required(
        `Option text in ${LANGUAGE_DISPLAY_NAMES[lang]} is required`
      );
    });

    return Yup.object({
      requireIdentifier: Yup.boolean(),
      questionIdentifier: Yup.string().when("requireIdentifier", {
        is: true,
        then: (schema) => schema.required("Question identifier is required"),
        otherwise: (schema) =>
          schema
            .transform((v) => (typeof v === "string" ? v.trim() : v))
            .nullable(),
      }),
      questionType: Yup.string().required("Please select a question type"),
      questionTitle: Yup.object().shape(titleShape),
      isRequired: Yup.boolean().when("questionType", {
        is: "consent",
        then: (schema) =>
          schema.oneOf([true], "CONSENT questions must be required"),
      }),
      answerOptions: Yup.array().when("questionType", {
        is: (type: string) =>
          ["dropdown", "checkboxes", "radio", "consent"].includes(type),
        then: (schema) =>
          schema
            .of(
              Yup.object().shape({
                text: Yup.object().shape(optionTextShape),
                code: Yup.string().required("Answer Value is required"),
              })
            )
            .min(1, "At least one answer value is required"),
      }),
    });
  };

  const validationSchema = generateValidationSchema();

  // Handle form submission
  const handleSubmit = (values: QuestionFormData, { resetForm }: any) => {
    const { requireIdentifier, ...rest } = values;

    // If identifier is optional and empty, omit it from the payload
    const trimmedIdentifier = rest.questionIdentifier?.trim();
    const questionIdentifier = requireIdentifier
      ? trimmedIdentifier
      : trimmedIdentifier || undefined;

    // For consent questions, use the answer options from form (editable text, fixed codes)
    let answerOptions = rest.answerOptions;
    if (rest.questionType === "consent" && rest.answerOptions.length !== 2) {
      // Fallback if somehow options are missing
      answerOptions = [
        {
          text: {
            english: "Yes, I consent",
            sinhala: "ඔව්, මම එකඟයි",
            tamil: "ஆம், நான் சம்மதிக்கிறேன்",
          },
          code: "yes",
        },
        {
          text: {
            english: "No, I decline",
            sinhala: "නැත, මම ප්‍රතික්ෂේප කරමි",
            tamil: "இல்லை, நான் மறுக்கிறேன்",
          },
          code: "no",
        },
      ];
    }

    const finalFormData = {
      ...rest,
      questionIdentifier,
      answerOptions,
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
    { value: "radio", label: "Radio Buttons" },
    { value: "checkboxes", label: "Checkboxes" },
    { value: "date", label: "Date" },
    { value: "time", label: "Time" },
    { value: "number", label: "Number" },
    { value: "consent", label: "Consent" },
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

        {/* Language Navigation using LanguageTabs component */}
        {supportedLanguages.length > 1 && (
          <Box sx={{ mb: 3 }}>
            <LanguageTabs
              options={languageOptions}
              activeValue={activeLanguage}
              onChange={(value: string) =>
                handleLanguageChange(value as Language)
              }
            />
          </Box>
        )}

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
            // Check if all required language titles are filled
            const allLanguageTitlesFilled = supportedLanguages.every(
              (lang) => values.questionTitle[lang]?.trim() !== ""
            );

            const anyTitleTouched = supportedLanguages.some(
              (lang) => !!getIn(touched, `questionTitle.${lang}`)
            );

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
                    onChange={(e: any) => {
                      const newType = e.target.value;
                      setFieldValue("questionType", newType);

                      // Make consent questions required and initialize with default options
                      if (newType === "consent") {
                        setFieldValue("isRequired", true);
                        setFieldValue("answerOptions", [
                          {
                            text: {
                              english: "Yes",
                              sinhala: "ඔව්",
                              tamil: "ஆம்",
                            },
                            code: "yes",
                          },
                          {
                            text: {
                              english: "No",
                              sinhala: "නැත",
                              tamil: "இல்லை",
                            },
                            code: "no",
                          },
                        ]);
                      } else if (values.questionType === "consent") {
                        // Reset when switching away from consent
                        setFieldValue("isRequired", false);
                        setFieldValue("answerOptions", []);
                      }
                    }}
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
                    placeholder={`Type your question here in ${LANGUAGE_DISPLAY_NAMES[activeLanguage]}`}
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

                

                {/* Answer Options */}
                {(values.questionType === "dropdown" ||
                  values.questionType === "checkboxes" ||
                  values.questionType === "radio" ||
                  values.questionType === "consent") && (
                  <Box mb={2}>
                    <Typography
                      variant="body1"
                      fontWeight={500}
                      sx={{ mb: 0.5 }}
                    >
                      Answer Options {values.questionType === "consent" && "(Fixed: 2 options)"}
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
                              sx={{
                                mb: 2,
                                p: 2,
                                border: "1px solid #e0e0e0",
                                borderRadius: "8px",
                                backgroundColor: "#fafafa",
                              }}
                            >
                              <Box
                                sx={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  mb: 1,
                                }}
                              >
                                <Typography
                                  variant="caption"
                                  fontWeight={500}
                                  color="text.secondary"
                                >
                                  Option {index + 1}
                                </Typography>
                                {values.questionType !== "consent" && (
                                  <IconButton
                                    onClick={() => remove(index)}
                                    size="small"
                                    sx={{ color: "#f44336" }}
                                  >
                                    <DeleteOutlineIcon fontSize="small" />
                                  </IconButton>
                                )}
                              </Box>
                              <TextFieldWrapper
                                name={`answerOptions[${index}].text.${activeLanguage}`}
                                placeholder={`Option text in ${LANGUAGE_DISPLAY_NAMES[activeLanguage]}`}
                                fullWidth
                                size="small"
                                sx={{ mb: 1 }}
                              />
                              <TextFieldWrapper
                                name={`answerOptions[${index}].code`}
                                placeholder="excellent"
                                fullWidth
                                size="small"
                                label="Value"
                                disabled={values.questionType === "consent"}
                                InputProps={{
                                  readOnly: values.questionType === "consent",
                                }}
                              />
                            </Box>
                          ))}

                          {values.questionType !== "consent" && (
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
                                  code: "",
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
                          )}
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
                        disabled={values.questionType === "consent"}
                        sx={{
                          color: "#8b5cf6",
                          "&.Mui-checked": { color: "#8b5cf6" },
                        }}
                      />
                    }
                    label={
                      values.questionType === "consent"
                        ? "Make this question required (Always required for CONSENT)"
                        : "Make this question required"
                    }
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
