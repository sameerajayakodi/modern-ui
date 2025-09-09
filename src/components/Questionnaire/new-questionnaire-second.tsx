/* eslint-disable @typescript-eslint/no-unused-vars */
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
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
import React, { useState } from "react";
import { DragDropContext, Draggable, Droppable } from "react-beautiful-dnd";
import * as Yup from "yup";
import TextFieldWrapper from "../../utils/ui-components/FormsUI/TextField";
import AddNewQuestion from "./AddNewQuestion";

// Question types
enum QuestionType {
  MULTIPLE_CHOICE = "MULTIPLE_CHOICE",
  SINGLE_CHOICE = "SINGLE_CHOICE",
  TEXT = "TEXT",
  DROPDOWN = "DROPDOWN",
}

// Language enum
enum Language {
  ENGLISH = "english",
  SINHALA = "sinhala",
  TAMIL = "tamil",
}

// Question model
interface QuestionOption {
  id: string;
  text: {
    [Language.ENGLISH]: string;
    [Language.SINHALA]: string;
    [Language.TAMIL]: string;
  };
}

interface Question {
  id: string;
  type: QuestionType;
  required: boolean;
  text: {
    [Language.ENGLISH]: string;
    [Language.SINHALA]: string;
    [Language.TAMIL]: string;
  };
  options: QuestionOption[];
  category: string;
}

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
    questions: [
      {
        id: "q1",
        type: QuestionType.SINGLE_CHOICE,
        required: true,
        text: {
          [Language.ENGLISH]: "What is Your Payment Method?",
          [Language.SINHALA]: "ඔබගේ ගෙවීම් ක්‍රමය කුමක්ද?",
          [Language.TAMIL]: "உங்கள் பணம் செலுத்தும் முறை என்ன?",
        },
        options: [
          {
            id: "opt1",
            text: {
              [Language.ENGLISH]: "Cash on Delivery",
              [Language.SINHALA]: "භාරදීමේදී මුදල්",
              [Language.TAMIL]: "டெலிவரியின் போது பணம்",
            },
          },
          {
            id: "opt2",
            text: {
              [Language.ENGLISH]: "Credit Card",
              [Language.SINHALA]: "ණයපත",
              [Language.TAMIL]: "கிரெடிட் கார்டு",
            },
          },
          {
            id: "opt3",
            text: {
              [Language.ENGLISH]: "Online Bank Transfer",
              [Language.SINHALA]: "මාර්ගගත බැංකු මාරු කිරීම",
              [Language.TAMIL]: "ஆன்லைன் வங்கி பரிமாற்றம்",
            },
          },
        ],
        category: "Payment",
      },
      {
        id: "q2",
        type: QuestionType.DROPDOWN,
        required: true,
        text: {
          [Language.ENGLISH]: "What is Your Internet Connection Type?",
          [Language.SINHALA]: "ඔබගේ අන්තර්ජාල සම්බන්ධතා වර්ගය කුමක්ද?",
          [Language.TAMIL]: "உங்கள் இணைய இணைப்பு வகை என்ன?",
        },
        options: [
          {
            id: "opt1",
            text: {
              [Language.ENGLISH]: "Fiber Optic",
              [Language.SINHALA]: "ෆයිබර් ඔප්ටික්",
              [Language.TAMIL]: "ஃபைபர் ஆப்டிக்",
            },
          },
          {
            id: "opt2",
            text: {
              [Language.ENGLISH]: "DSL",
              [Language.SINHALA]: "DSL",
              [Language.TAMIL]: "DSL",
            },
          },
          {
            id: "opt3",
            text: {
              [Language.ENGLISH]: "Mobile Data",
              [Language.SINHALA]: "ජංගම දත්ත",
              [Language.TAMIL]: "மொபைல் டேட்டா",
            },
          },
        ],
        category: "Connection",
      },
      {
        id: "q3",
        type: QuestionType.SINGLE_CHOICE,
        required: false,
        text: {
          [Language.ENGLISH]: "How Often Do You Shop Online?",
          [Language.SINHALA]: "ඔබ මාර්ගගතව කොපමණ වාර ගණනක් සාප්පු සවාරි යනවාද?",
          [Language.TAMIL]:
            "நீங்கள் எத்தனை முறை ஆன்லைனில் ஷாப்பிங் செய்கிறீர்கள்?",
        },
        options: [
          {
            id: "opt1",
            text: {
              [Language.ENGLISH]: "Weekly",
              [Language.SINHALA]: "සතිපතා",
              [Language.TAMIL]: "வாராந்திர",
            },
          },
          {
            id: "opt2",
            text: {
              [Language.ENGLISH]: "Monthly",
              [Language.SINHALA]: "මාසික",
              [Language.TAMIL]: "மாதாந்திர",
            },
          },
          {
            id: "opt3",
            text: {
              [Language.ENGLISH]: "Rarely",
              [Language.SINHALA]: "කලාතුරකින්",
              [Language.TAMIL]: "அரிதாக",
            },
          },
        ],
        category: "Shopping",
      },
    ],
  };

  // Validation schema
  const validationSchema = Yup.object({
    title: Yup.string().required("Title is required"),
    description: Yup.string().required("Description is required"),
  });

  // Handle language change
  const handleLanguageChange = (
    event: React.SyntheticEvent,
    newValue: Language
  ) => {
    setActiveLanguage(newValue);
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

  // Handle removing an option from a question
  const removeOption = (
    questionId: string,
    optionId: string,
    values: FormData,
    setValues: any
  ) => {
    setValues({
      ...values,
      questions: values.questions.map((question) => {
        if (question.id === questionId) {
          return {
            ...question,
            options: question.options.filter((opt) => opt.id !== optionId),
          };
        }
        return question;
      }),
    });
  };

  // Handle form submission
  const handleSubmit = (values: FormData) => {
    if (onSubmit) {
      onSubmit(values);
    }
    console.log("Form submitted:", values);
  };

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

  // Render question based on type
  const renderQuestionByType = (
    question: Question,
    values: FormData,
    index: number
  ) => {
    switch (question.type) {
      case QuestionType.SINGLE_CHOICE:
        return (
          <RadioGroup>
            {question.options.map((option) => (
              <FormControlLabel
                key={option.id}
                value={option.id}
                control={<Radio />}
                label={option.text[activeLanguage]}
              />
            ))}
          </RadioGroup>
        );

      case QuestionType.MULTIPLE_CHOICE:
        return (
          <div>
            {question.options.map((option) => (
              <FormControlLabel
                key={option.id}
                control={<Checkbox />}
                label={option.text[activeLanguage]}
              />
            ))}
          </div>
        );

      case QuestionType.DROPDOWN:
        return (
          <FormControl fullWidth variant="outlined" size="small">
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
          <TextField fullWidth size="small" placeholder="Enter your answer" />
        );

      default:
        return null;
    }
  };

  return (
    <Grid container spacing={2}>
      <Grid item xs={8}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({ values, setFieldValue, resetForm, setValues }) => (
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
                        textTransform: "none",
                        borderRadius: "8px 0 0 8px",
                        fontWeight: 600,
                        px: 3,
                        py: 1.4,
                        fontSize: "0.9rem",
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
                        fontSize: "0.9rem",
                        fontWeight: 600,
                        px: 3,
                        py: 1.4,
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
                        py: 1.4,
                        fontSize: "0.9rem",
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
                                  <Paper
                                    elevation={1}
                                    sx={{
                                      p: 2,
                                      borderLeft: "4px solid",
                                      borderColor: question.required
                                        ? "#6366f1"
                                        : "#d1d5db",
                                    }}
                                  >
                                    <Box
                                      display="flex"
                                      justifyContent="space-between"
                                      alignItems="center"
                                      mb={1}
                                    >
                                      <Box display="flex" alignItems="center">
                                        <Box
                                          {...provided.dragHandleProps}
                                          sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            color: "#6b7280",
                                            mr: 1,
                                          }}
                                        >
                                          <DragIndicatorIcon />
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
                                          }}
                                        >
                                          {index + 1}
                                        </Box>
                                        {question.text[activeLanguage]}
                                        <Box
                                          ml={2}
                                          display="flex"
                                          alignItems="center"
                                        >
                                          <FormControlLabel
                                            control={
                                              <Checkbox
                                                size="small"
                                                checked={question.required}
                                                onChange={(e) => {
                                                  const updatedQuestions = [
                                                    ...values.questions,
                                                  ];
                                                  updatedQuestions[
                                                    index
                                                  ].required = e.target.checked;
                                                  setFieldValue(
                                                    "questions",
                                                    updatedQuestions
                                                  );
                                                }}
                                              />
                                            }
                                            label="Required"
                                          />
                                          <FormControl
                                            variant="outlined"
                                            size="small"
                                            sx={{ minWidth: 120, ml: 2 }}
                                          >
                                            <Select
                                              value={question.type}
                                              onChange={(e) => {
                                                const updatedQuestions = [
                                                  ...values.questions,
                                                ];
                                                updatedQuestions[index].type = e
                                                  .target.value as QuestionType;
                                                setFieldValue(
                                                  "questions",
                                                  updatedQuestions
                                                );
                                              }}
                                            >
                                              <MenuItem
                                                value={
                                                  QuestionType.SINGLE_CHOICE
                                                }
                                              >
                                                Single Choice
                                              </MenuItem>
                                              <MenuItem
                                                value={
                                                  QuestionType.MULTIPLE_CHOICE
                                                }
                                              >
                                                Multiple Choice
                                              </MenuItem>
                                              <MenuItem
                                                value={QuestionType.DROPDOWN}
                                              >
                                                Dropdown
                                              </MenuItem>
                                              <MenuItem
                                                value={QuestionType.TEXT}
                                              >
                                                Text
                                              </MenuItem>
                                            </Select>
                                          </FormControl>
                                        </Box>
                                      </Box>
                                      <IconButton
                                        color="error"
                                        onClick={() =>
                                          removeQuestion(
                                            question.id,
                                            values,
                                            setValues
                                          )
                                        }
                                      >
                                        <DeleteOutlineIcon />
                                      </IconButton>
                                    </Box>

                                    {/* Question preview */}
                                    <Box pl={5}>
                                      <Box sx={{ opacity: 0.8, mb: 2 }}>
                                        {renderQuestionByType(
                                          question,
                                          values,
                                          index
                                        )}
                                      </Box>

                                      {/* Options management (if not a text question) */}
                                      {question.type !== QuestionType.TEXT && (
                                        <Box>
                                          <Typography
                                            variant="body2"
                                            fontWeight="bold"
                                            gutterBottom
                                          >
                                            Options:
                                          </Typography>
                                          {question.options.map(
                                            (option, optIndex) => (
                                              <Box
                                                key={option.id}
                                                display="flex"
                                                alignItems="center"
                                                mb={1}
                                                sx={{ ml: 2 }}
                                              >
                                                <TextField
                                                  size="small"
                                                  value={
                                                    option.text[activeLanguage]
                                                  }
                                                  onChange={(e) => {
                                                    const updatedQuestions = [
                                                      ...values.questions,
                                                    ];
                                                    updatedQuestions[
                                                      index
                                                    ].options[optIndex].text[
                                                      activeLanguage
                                                    ] = e.target.value;
                                                    setFieldValue(
                                                      "questions",
                                                      updatedQuestions
                                                    );
                                                  }}
                                                  sx={{ mr: 2, minWidth: 200 }}
                                                />
                                                <IconButton
                                                  size="small"
                                                  color="error"
                                                  onClick={() =>
                                                    removeOption(
                                                      question.id,
                                                      option.id,
                                                      values,
                                                      setValues
                                                    )
                                                  }
                                                  disabled={
                                                    question.options.length <= 1
                                                  }
                                                >
                                                  <DeleteOutlineIcon fontSize="small" />
                                                </IconButton>
                                              </Box>
                                            )
                                          )}
                                          <Button
                                            startIcon={<AddCircleOutlineIcon />}
                                            variant="outlined"
                                            size="small"
                                            sx={{ mt: 1, ml: 2 }}
                                          >
                                            Add Option
                                          </Button>
                                        </Box>
                                      )}
                                    </Box>

                                    {/* Category Badge */}
                                    <Box
                                      display="flex"
                                      justifyContent="flex-end"
                                      mt={2}
                                    >
                                      <Box
                                        sx={{
                                          backgroundColor:
                                            question.category === "Payment"
                                              ? "#ede9fe"
                                              : question.category ===
                                                "Connection"
                                              ? "#e0f2fe"
                                              : question.category === "Shopping"
                                              ? "#fef3c7"
                                              : "#f3f4f6",
                                          color:
                                            question.category === "Payment"
                                              ? "#6d28d9"
                                              : question.category ===
                                                "Connection"
                                              ? "#0284c7"
                                              : question.category === "Shopping"
                                              ? "#d97706"
                                              : "#4b5563",
                                          py: 0.5,
                                          px: 1.5,
                                          borderRadius: 4,
                                          fontSize: "0.75rem",
                                          fontWeight: 500,
                                        }}
                                      >
                                        {question.category}
                                      </Box>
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

                  <Box mt={2} display="flex" justifyContent="center">
                    <Button
                      startIcon={<AddCircleOutlineIcon />}
                      variant="outlined"
                      sx={{
                        borderColor: "#6366f1",
                        color: "#6366f1",
                        "&:hover": {
                          borderColor: "#4f46e5",
                          backgroundColor: "#6366f10a",
                        },
                      }}
                    >
                      Add Question
                    </Button>
                  </Box>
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
      </Grid>
      <Grid item xs={4}>
        <AddNewQuestion />
      </Grid>
    </Grid>
  );
};

export default QuestionnaireBuilder;
