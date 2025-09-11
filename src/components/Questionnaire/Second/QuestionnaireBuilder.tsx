/* eslint-disable @typescript-eslint/no-unused-vars */
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import MenuIcon from "@mui/icons-material/Menu";
import RefreshIcon from "@mui/icons-material/Refresh";
import {
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { Form, Formik } from "formik";
import React, { useCallback, useEffect, useState } from "react";
import { DragDropContext, Draggable, Droppable } from "react-beautiful-dnd";
import { useLocation } from "react-router-dom";
import * as Yup from "yup";
import TextFieldWrapper from "../../../utils/ui-components/FormsUI/TextField";
import LanguageTabs from "../LanguageTabs";
import AddNewQuestion from "./AddNewQuestion";

// Question types
enum QuestionType {
  TEXT = "text",
  SINGLE_CHOICE = "radio",
  DROPDOWN = "dropdown",
  CHECKBOXES = "checkboxes",
  DATE = "date",
  TIME = "time",
  FILE_UPLOAD = "fileUpload",
  NUMBER = "number",
}

// Language enum and mapping
enum Language {
  ENGLISH = "english",
  SINHALA = "sinhala",
  TAMIL = "tamil",
}

// Language code to enum mapping
const LANGUAGE_CODE_TO_ENUM: Record<string, Language> = {
  en: Language.ENGLISH,
  si: Language.SINHALA,
  ta: Language.TAMIL,
};

// Language enum to code mapping
const LANGUAGE_ENUM_TO_CODE: Record<Language, string> = {
  [Language.ENGLISH]: "en",
  [Language.SINHALA]: "si",
  [Language.TAMIL]: "ta",
};

// Language display names
const LANGUAGE_DISPLAY_NAMES: Record<Language, string> = {
  [Language.ENGLISH]: "English",
  [Language.SINHALA]: "සිංහල",
  [Language.TAMIL]: "தமிழ்",
};

// Question option model
interface QuestionOption {
  id: string;
  text: {
    [key in Language]?: string;
  };
  code: string;
}

// Question model
interface Question {
  id: string;
  questionIdentifier: string;
  type: QuestionType;
  required: boolean;
  text: {
    [key in Language]?: string;
  };
  options: QuestionOption[];
  category?: string;
  minValue?: number;
  maxValue?: number;
  allowMultiple?: boolean;
  fileTypes?: string[];
}

// Form data model
interface FormData {
  survey_title: {
    [key in Language]?: string;
  };
  description: {
    [key in Language]?: string;
  };
  languages: {
    [key in Language]: boolean;
  };
  questions: Question[];
}

// AddNewQuestion form data interface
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
  requireIdentifier?: boolean;
}

interface ReceivedFormData {
  questionnaire_name: string;
  supported_languages: string[];
  distribution_medium: string[];
  template: string;
}

interface Props {
  onSubmit?: (values: FormData) => void;
}

const QuestionnaireBuilder: React.FC<Props> = ({ onSubmit }) => {
  const location = useLocation();
  const processedFormData = location.state;
  const [receivedFormData, setReceivedFormData] =
    useState<ReceivedFormData | null>(null);

  // Get supported languages from receivedFormData
  const [supportedLanguages, setSupportedLanguages] = useState<Language[]>([
    Language.ENGLISH,
  ]);

  // Set active language (default to first supported language)
  const [activeLanguage, setActiveLanguage] = useState<Language>(
    Language.ENGLISH
  );

  // Initialize form data based on receivedFormData
  useEffect(() => {
    if (processedFormData) {
      setReceivedFormData(processedFormData);
      console.log("Received form data:", processedFormData);
      // Extract supported languages from receivedFormData
      if (
        processedFormData.supported_languages &&
        Array.isArray(processedFormData.supported_languages)
      ) {
        const languages = processedFormData.supported_languages
          .map((code) => LANGUAGE_CODE_TO_ENUM[code])
          .filter(Boolean) as Language[];

        if (languages.length > 0) {
          setSupportedLanguages(languages);
          setActiveLanguage(languages[0]);
        }
      }
    }
  }, [processedFormData]);

  // Generate language options for the LanguageTabs component
  const languageOptions = supportedLanguages.map((lang) => ({
    label: LANGUAGE_DISPLAY_NAMES[lang],
    value: lang,
  }));

  // Initialize languages object for form data
  const initialLanguagesState: { [key in Language]: boolean } = {
    [Language.ENGLISH]: false,
    [Language.SINHALA]: false,
    [Language.TAMIL]: false,
  };

  // Set supported languages to true
  supportedLanguages.forEach((lang) => {
    initialLanguagesState[lang] = true;
  });

  // Initial form values
  const initialValues: FormData = {
    survey_title: {},
    description: {},
    languages: initialLanguagesState,
    questions: [],
  };

  // Validation schema
  const validationSchema = Yup.object().shape({
    survey_title: Yup.object().test(
      "requiredLanguages",
      "Survey title is required for all supported languages",
      function (value) {
        const { languages } = this.parent;
        for (const lang in languages) {
          if (languages[lang] && !value?.[lang as Language]) {
            return false;
          }
        }
        return true;
      }
    ),
    description: Yup.object().test(
      "requiredLanguages",
      "Description is required for all supported languages",
      function (value) {
        const { languages } = this.parent;
        for (const lang in languages) {
          if (languages[lang] && !value?.[lang as Language]) {
            return false;
          }
        }
        return true;
      }
    ),
  });

  // Handle question reordering via drag and drop
  const handleDragEnd = (result: any, values: FormData, setValues: any) => {
    if (!result.destination) {
      return;
    }

    const items = Array.from(values.questions);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setValues({
      ...values,
      questions: items,
    });
  };

  // Handle removing a question
  const removeQuestion = (
    questionId: string,
    values: FormData,
    setValues: any
  ) => {
    setValues({
      ...values,
      questions: values.questions.filter((q) => q.id !== questionId),
    });
  };

  // Handle form submission
  const handleSubmit = (values: FormData) => {
    if (onSubmit) {
      onSubmit(values);
    }
    console.log("Form submitted:", values);
  };

  // Add a new question from AddNewQuestion component
  const handleAddQuestion = useCallback(
    (
      newQuestionData: QuestionFormData,
      setValues: (values: FormData) => void,
      values: FormData
    ) => {
      // Generate unique ID for the question
      const newQuestionId = `q${Date.now()}`;

      // Convert QuestionFormData text fields to match our Question model
      const questionText: { [key in Language]?: string } = {};
      const optionsText: Array<{
        id: string;
        text: { [key in Language]?: string };
        code: string;
      }> = [];

      // Map text fields to appropriate language keys
      supportedLanguages.forEach((lang) => {
        if (
          lang === Language.ENGLISH &&
          newQuestionData.questionTitle.english
        ) {
          questionText[lang] = newQuestionData.questionTitle.english;
        } else if (
          lang === Language.SINHALA &&
          newQuestionData.questionTitle.sinhala
        ) {
          questionText[lang] = newQuestionData.questionTitle.sinhala;
        } else if (
          lang === Language.TAMIL &&
          newQuestionData.questionTitle.tamil
        ) {
          questionText[lang] = newQuestionData.questionTitle.tamil;
        }
      });

      // Map option text fields to appropriate language keys
      newQuestionData.answerOptions.forEach((opt, index) => {
        const optionText: { [key in Language]?: string } = {};

        supportedLanguages.forEach((lang) => {
          if (lang === Language.ENGLISH && opt.text.english) {
            optionText[lang] = opt.text.english;
          } else if (lang === Language.SINHALA && opt.text.sinhala) {
            optionText[lang] = opt.text.sinhala;
          } else if (lang === Language.TAMIL && opt.text.tamil) {
            optionText[lang] = opt.text.tamil;
          }
        });

        optionsText.push({
          id: `opt${index + 1}_${newQuestionId}`,
          text: optionText,
          code: opt.code,
        });
      });

      // Map the question form data to the Question interface
      const newQuestion: Question = {
        id: newQuestionId,
        questionIdentifier: newQuestionData.questionIdentifier || newQuestionId,
        type: newQuestionData.questionType as QuestionType,
        required: newQuestionData.isRequired,
        text: questionText,
        options: optionsText,
        minValue: newQuestionData.minValue,
        maxValue: newQuestionData.maxValue,
        allowMultiple: newQuestionData.allowMultiple,
        fileTypes: newQuestionData.fileTypes,
        category: "New Question", // Default category - you can modify this as needed
      };

      // Update the form values with the new question
      setValues({
        ...values,
        questions: [...values.questions, newQuestion],
      });
    },
    [supportedLanguages]
  );

  // Render question based on type (this is for the preview)
  const renderQuestionByType = (
    question: Question,
    activeLanguage: Language
  ) => {
    switch (question.type) {
      case QuestionType.SINGLE_CHOICE:
        return (
          <RadioGroup>
            {question.options.map((option) => (
              <FormControlLabel
                key={option.id}
                value={option.id}
                control={<Radio disabled />}
                label={option.text[activeLanguage] || ""}
              />
            ))}
          </RadioGroup>
        );

      case QuestionType.CHECKBOXES:
        return (
          <div>
            {question.options.map((option) => (
              <FormControlLabel
                key={option.id}
                control={<Checkbox disabled />}
                label={option.text[activeLanguage] || ""}
              />
            ))}
          </div>
        );

      case QuestionType.DROPDOWN:
        return (
          <FormControl fullWidth variant="outlined" size="small" disabled>
            <Select
              value=""
              displayEmpty
              renderValue={() => <em>Select an option</em>}
            >
              {question.options.map((option) => (
                <MenuItem key={option.id} value={option.id}>
                  {option.text[activeLanguage] || ""}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        );

      case QuestionType.TEXT:
        return (
          <TextField
            fullWidth
            size="small"
            placeholder="Enter your answer"
            disabled
          />
        );

      case QuestionType.NUMBER:
        return (
          <TextField
            fullWidth
            type="number"
            size="small"
            placeholder="Enter a number"
            disabled
            InputProps={{
              inputProps: {
                min: question.minValue,
                max: question.maxValue,
              },
            }}
          />
        );

      case QuestionType.DATE:
        return (
          <TextField
            fullWidth
            type="date"
            size="small"
            InputLabelProps={{ shrink: true }}
            disabled
          />
        );

      case QuestionType.TIME:
        return (
          <TextField
            fullWidth
            type="time"
            size="small"
            InputLabelProps={{ shrink: true }}
            disabled
          />
        );

      case QuestionType.FILE_UPLOAD:
        return (
          <Box>
            <Button variant="outlined" size="small" component="label" disabled>
              {question.allowMultiple ? "Upload Files" : "Upload File"}
              <input
                type="file"
                hidden
                multiple={question.allowMultiple}
                accept={question.fileTypes?.join(",")}
                disabled
              />
            </Button>
            {question.allowMultiple && (
              <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                Multiple files allowed
              </Typography>
            )}
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Grid container spacing={2} sx={{ fontFamily: "inter" }}>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ values, resetForm, setValues, errors, touched }) => (
          <>
            <Grid item xs={8}>
              <Paper elevation={3} sx={{ p: 4 }}>
                <Form>
                  {/* Language Navigation */}
                  {supportedLanguages.length > 0 && (
                    <LanguageTabs
                      options={languageOptions}
                      activeValue={activeLanguage}
                      onChange={(value) => setActiveLanguage(value as Language)}
                    />
                  )}

                  {/* Survey Title - with language support */}
                  <Box mb={3}>
                    <Typography variant="subtitle1" gutterBottom>
                      Survey Title
                    </Typography>
                    <TextFieldWrapper
                      name={`survey_title.${activeLanguage}`}
                      fullWidth
                      placeholder={`Enter survey title in ${LANGUAGE_DISPLAY_NAMES[activeLanguage]}`}
                      size="small"
                      error={
                        Boolean(touched.survey_title) &&
                        Boolean(errors.survey_title)
                      }
                      helperText={
                        touched.survey_title &&
                        typeof errors.survey_title === "string"
                          ? errors.survey_title
                          : ""
                      }
                    />
                  </Box>

                  {/* Description - with language support */}
                  <Box mb={3}>
                    <Typography variant="subtitle1" gutterBottom>
                      Description
                    </Typography>
                    <TextFieldWrapper
                      name={`description.${activeLanguage}`}
                      fullWidth
                      multiline
                      rows={2}
                      placeholder={`Enter survey description in ${LANGUAGE_DISPLAY_NAMES[activeLanguage]}`}
                      size="small"
                      error={
                        Boolean(touched.description) &&
                        Boolean(errors.description)
                      }
                      helperText={
                        touched.description &&
                        typeof errors.description === "string"
                          ? errors.description
                          : ""
                      }
                    />
                  </Box>

                  {/* Questions Section */}
                  <Box mb={4}>
                    {values.questions.length === 0 ? (
                      <Paper
                        elevation={0}
                        sx={{
                          p: 4,
                          textAlign: "center",
                          border: "2px dashed #d1d5db",
                          borderRadius: 2,
                          backgroundColor: "#f9fafb",
                        }}
                      >
                        <Typography color="text.secondary" mb={2}>
                          No questions added yet
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Use the form on the right to add questions to your
                          questionnaire
                        </Typography>
                      </Paper>
                    ) : (
                      <DragDropContext
                        onDragEnd={(result) =>
                          handleDragEnd(result, values, setValues)
                        }
                      >
                        <Droppable droppableId="questions">
                          {(provided) => (
                            <div
                              {...provided.droppableProps}
                              ref={provided.innerRef}
                            >
                              {values.questions.map((question, index) => (
                                <Draggable
                                  key={question.id}
                                  draggableId={question.id}
                                  index={index}
                                >
                                  {(provided) => (
                                    <Box
                                      ref={provided.innerRef}
                                      {...provided.draggableProps}
                                      mb={2}
                                    >
                                      {/* Simplified question view */}
                                      <Paper
                                        elevation={1}
                                        sx={{
                                          p: 3,
                                          borderLeft: "4px solid",
                                          borderColor: "#8a38f5",
                                          backgroundColor: "#f5f8ff",
                                        }}
                                      >
                                        {/* Question header with drag handle and number */}
                                        <Box
                                          display="flex"
                                          justifyContent="space-between"
                                          alignItems="flex-start"
                                          mb={2}
                                        >
                                          <Box
                                            display="flex"
                                            alignItems="center"
                                          >
                                            <Box
                                              {...provided.dragHandleProps}
                                              sx={{
                                                display: "flex",
                                                alignItems: "center",
                                                color: "#6b7280",
                                                mr: 1,
                                                cursor: "grab",
                                              }}
                                            >
                                              <MenuIcon />
                                            </Box>

                                            <Box
                                              sx={{
                                                backgroundColor: "#6366f1",
                                                color: "white",
                                                borderRadius: "50%",
                                                width: 28,
                                                height: 28,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                mr: 2,
                                                fontWeight: "bold",
                                              }}
                                            >
                                              {index + 1}
                                            </Box>
                                            {/* Question text */}
                                            <Typography variant="h2">
                                              {question.text[activeLanguage] ||
                                                ""}
                                              {question.required && (
                                                <Typography
                                                  component="span"
                                                  color="error"
                                                  sx={{ ml: 0.5 }}
                                                >
                                                  *
                                                </Typography>
                                              )}
                                            </Typography>
                                          </Box>

                                          {/* Delete button */}
                                          <IconButton
                                            color="error"
                                            onClick={() =>
                                              removeQuestion(
                                                question.id,
                                                values,
                                                setValues
                                              )
                                            }
                                            size="small"
                                            sx={{
                                              backgroundColor: "#fee2e2",
                                              "&:hover": {
                                                backgroundColor: "#fecaca",
                                              },
                                            }}
                                          >
                                            <DeleteOutlineIcon />
                                          </IconButton>
                                        </Box>

                                        {/* Question preview */}
                                        <Box sx={{ mt: 2 }}>
                                          {renderQuestionByType(
                                            question,
                                            activeLanguage
                                          )}
                                        </Box>
                                      </Paper>
                                    </Box>
                                  )}
                                </Draggable>
                              ))}
                              {provided.placeholder}
                            </div>
                          )}
                        </Droppable>
                      </DragDropContext>
                    )}
                  </Box>

                  {/* Action Buttons */}
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mt: 4,
                    }}
                  >
                    <Button
                      variant="outlined"
                      startIcon={<RefreshIcon />}
                      onClick={() => resetForm()}
                      sx={{
                        borderRadius: "5px",
                        color: "#383737ff",
                        borderColor: "#d1d5db",
                        "&:hover": {
                          borderColor: "#9ca3af",
                          color: "#666666ff",
                        },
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
              </Paper>
            </Grid>

            {/* Add the AddNewQuestion component with access to the same Formik context */}
            <Grid item xs={4}>
              <AddNewQuestion
                onQuestionAdded={(newQuestion) => {
                  handleAddQuestion(newQuestion, setValues, values);
                }}
              />
            </Grid>
          </>
        )}
      </Formik>
    </Grid>
  );
};

export default QuestionnaireBuilder;
