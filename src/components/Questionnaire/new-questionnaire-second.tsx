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
import React, { useCallback, useState } from "react";
import { DragDropContext, Draggable, Droppable } from "react-beautiful-dnd";
import * as Yup from "yup";
import TextFieldWrapper from "../../utils/ui-components/FormsUI/TextField";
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

// Language enum
enum Language {
  ENGLISH = "english",
  SINHALA = "sinhala",
  TAMIL = "tamil",
}

// Question option model
interface QuestionOption {
  id: string;
  text: {
    [Language.ENGLISH]: string;
    [Language.SINHALA]: string;
    [Language.TAMIL]: string;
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
    [Language.ENGLISH]: string;
    [Language.SINHALA]: string;
    [Language.TAMIL]: string;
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
  title: string;
  description: string;
  languages: {
    [Language.ENGLISH]: boolean;
    [Language.SINHALA]: boolean;
    [Language.TAMIL]: boolean;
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

interface Props {
  onSubmit?: (values: FormData) => void;
}

const QuestionnaireBuilder: React.FC<Props> = ({ onSubmit }) => {
  const [activeLanguage, setActiveLanguage] = useState<Language>(
    Language.ENGLISH
  );

  // Initial form values
  const initialValues: FormData = {
    title: "",
    description: "",
    languages: {
      [Language.ENGLISH]: true,
      [Language.SINHALA]: false,
      [Language.TAMIL]: false,
    },
    questions: [],
  };

  // Validation schema
  const validationSchema = Yup.object({
    title: Yup.string().required("Title is required"),
    description: Yup.string().required("Description is required"),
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

      // Map the question form data to the Question interface
      const newQuestion: Question = {
        id: newQuestionId,
        questionIdentifier: newQuestionData.questionIdentifier || newQuestionId,
        type: newQuestionData.questionType as QuestionType,
        required: newQuestionData.isRequired,
        text: {
          [Language.ENGLISH]: newQuestionData.questionTitle.english,
          [Language.SINHALA]: newQuestionData.questionTitle.sinhala,
          [Language.TAMIL]: newQuestionData.questionTitle.tamil,
        },
        options: newQuestionData.answerOptions.map((opt, index) => ({
          id: `opt${index + 1}_${newQuestionId}`,
          text: {
            [Language.ENGLISH]: opt.text.english,
            [Language.SINHALA]: opt.text.sinhala,
            [Language.TAMIL]: opt.text.tamil,
          },
          code: opt.code,
        })),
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
    []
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
                label={option.text[activeLanguage]}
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
                label={option.text[activeLanguage]}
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
                  {option.text[activeLanguage]}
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
    <Grid container spacing={2}>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ values, resetForm, setValues }) => (
          <>
            <Grid item xs={8}>
              <Paper elevation={3} sx={{ p: 4 }}>
                <Form>
                  {/* Survey Title */}
                  <Box mb={3}>
                    <Typography variant="subtitle1" gutterBottom>
                      Survey Title
                    </Typography>
                    <TextFieldWrapper
                      name="title"
                      fullWidth
                      placeholder="Enter survey title"
                      size="small"
                    />
                  </Box>

                  {/* Description */}
                  <Box mb={3}>
                    <Typography variant="subtitle1" gutterBottom>
                      Description
                    </Typography>
                    <TextFieldWrapper
                      name="description"
                      fullWidth
                      multiline
                      rows={2}
                      placeholder="Enter survey description"
                      size="small"
                    />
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
                        aria-selected={activeLanguage === Language.ENGLISH}
                        value="ENGLISH"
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
                          bgcolor:
                            activeLanguage === Language.ENGLISH
                              ? "#6366f120"
                              : "transparent",
                          "&:hover": {
                            bgcolor:
                              activeLanguage === Language.ENGLISH
                                ? "#6366f130"
                                : "action.hover",
                          },
                        }}
                      >
                        English
                      </Button>
                      <Button
                        role="tab"
                        aria-selected={activeLanguage === Language.SINHALA}
                        value="SINHALA"
                        onClick={() => setActiveLanguage(Language.SINHALA)}
                        sx={{
                          textTransform: "none",
                          fontSize: "1rem",
                          fontWeight: 600,
                          px: 3,
                          color: "black",
                          borderRadius: 0,
                          border: "1px solid",
                          borderColor: "divider",
                          ml: "-1px",
                          bgcolor:
                            activeLanguage === Language.SINHALA
                              ? "#6366f120"
                              : "transparent",
                          "&:hover": {
                            bgcolor:
                              activeLanguage === Language.SINHALA
                                ? "#6366f130"
                                : "action.hover",
                          },
                        }}
                      >
                        සිංහල
                      </Button>
                      <Button
                        role="tab"
                        aria-selected={activeLanguage === Language.TAMIL}
                        value="TAMIL"
                        onClick={() => setActiveLanguage(Language.TAMIL)}
                        sx={{
                          textTransform: "none",
                          borderRadius: "0 8px 8px 0",
                          fontWeight: 600,
                          px: 3,
                          color: "black",
                          fontSize: "1rem",
                          border: "1px solid",
                          borderColor: "divider",
                          ml: "-1px",
                          bgcolor:
                            activeLanguage === Language.TAMIL
                              ? "#6366f120"
                              : "transparent",
                          "&:hover": {
                            bgcolor:
                              activeLanguage === Language.TAMIL
                                ? "#6366f130"
                                : "action.hover",
                          },
                        }}
                      >
                        தமிழ்
                      </Button>
                    </Box>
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
                                              {question.text[activeLanguage]}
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
