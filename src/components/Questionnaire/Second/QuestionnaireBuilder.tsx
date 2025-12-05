/* eslint-disable @typescript-eslint/no-unused-vars */
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import DesktopWindowsIcon from "@mui/icons-material/DesktopWindows";
import MenuIcon from "@mui/icons-material/Menu";
import RefreshIcon from "@mui/icons-material/Refresh";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import ShareIcon from "@mui/icons-material/Share";
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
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
import { Form, Formik, FormikHelpers } from "formik";
import React, { useCallback, useEffect, useState } from "react";
import { DragDropContext, Draggable, Droppable } from "react-beautiful-dnd";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import * as Yup from "yup";
import {
  addQuestion,
  clearQuestionnaire,
  initializeDraft,
  removeQuestion as removeQuestionFromRedux,
  selectActiveLanguage,
  selectDescription,
  selectDistributionMediums,
  selectLastSaved,
  selectQuestionnaireName,
  selectQuestions,
  selectQuestionsCount,
  selectSettings,
  selectSupportedLanguages,
  selectSurveyTitle,
  selectTemplate,
  selectEditingId,
  setActiveLanguage,
  updateDescription,
  updateSettings,
  updateThankYouMessage,
  updateOptOutMessage,
  updateSupportedLanguages,
  updateSurveyTitle,
  QuestionnaireSettings,
} from "../../../redux/slices/questionnaireBuilderSlice";

import { createQuestionnaire, updateQuestionnaireById } from "../../../assets/_services/questionnaire-service";
import { TemplateService } from "../../../assets/_services/template-service";
import { template } from "../../../assets/api/template";
// Adjust the import path to your snackbar utility file
import { openSnackBar } from "../../../utils/ui-components/CustomSnackBar";
import TextFieldWrapper from "../../../utils/ui-components/FormsUI/TextField";
import LanguageTabs from "../LanguageTabs";
import QuizTemplatePreview from "../QuizTemplate/QuizTemplatePreview";
import AddNewQuestion from "./AddNewQuestion";

// --- Enums and Interfaces (No Changes) ---
enum QuestionType {
  TEXT = "text",
  SINGLE_CHOICE = "radio",
  DROPDOWN = "dropdown",
  CHECKBOXES = "checkboxes",
  DATE = "date",
  TIME = "time",
  NUMBER = "number",
  CONSENT = "consent",
}

enum Language {
  ENGLISH = "english",
  SINHALA = "sinhala",
  TAMIL = "tamil",
}

const LANGUAGE_CODE_TO_ENUM: Record<string, Language> = {
  en: Language.ENGLISH,
  si: Language.SINHALA,
  ta: Language.TAMIL,
};

const LANGUAGE_ENUM_TO_CODE: Record<Language, string> = {
  [Language.ENGLISH]: "en",
  [Language.SINHALA]: "si",
  [Language.TAMIL]: "ta",
};

const LANGUAGE_DISPLAY_NAMES: Record<Language, string> = {
  [Language.ENGLISH]: "English",
  [Language.SINHALA]: "සිංහල",
  [Language.TAMIL]: "தமிழ்",
};

interface QuestionOption {
  id: string;
  text: { [key in Language]?: string };
  code: string;
}

interface Question {
  id: string;
  questionIdentifier: string;
  type: QuestionType;
  required: boolean;
  text: { [key in Language]?: string };
  options: QuestionOption[];
  category?: string;
  minValue?: number;
  maxValue?: number;
  allowMultiple?: boolean;
  fileTypes?: string[];
}

interface FormData {
  survey_title: { [key in Language]?: string };
  description: { [key in Language]?: string };
  languages: { [key in Language]: boolean };
  questions: Question[];
  settings: QuestionnaireSettings;
}

interface QuestionFormData {
  questionIdentifier?: string;
  questionType: string;
  questionTitle: { english: string; sinhala: string; tamil: string };
  isRequired: boolean;
  language: string;
  answerOptions: {
    text: { english: string; sinhala: string; tamil: string };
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
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  // Redux state
  const reduxQuestions = useSelector(selectQuestions);
  const reduxSupportedLanguages = useSelector(selectSupportedLanguages);
  const reduxActiveLanguage = useSelector(selectActiveLanguage);
  const lastSaved = useSelector(selectLastSaved);
  const questionsCount = useSelector(selectQuestionsCount);
  const reduxQuestionnaireName = useSelector(selectQuestionnaireName);
  const reduxDistributionMediums = useSelector(selectDistributionMediums);
  const reduxTemplate = useSelector(selectTemplate);
  const reduxSurveyTitle = useSelector(selectSurveyTitle);
  const reduxDescription = useSelector(selectDescription);
  const reduxSettings = useSelector(selectSettings);
  const editingId = useSelector(selectEditingId);

  const processedFormData = location.state;
  const [receivedFormData, setReceivedFormData] =
    useState<ReceivedFormData | null>(null);

  // Use Redux for supported languages and active language
  // Use Redux for supported languages and active language
  const [supportedLanguages, setSupportedLanguagesLocal] = useState<Language[]>(
    reduxSupportedLanguages
  );
  const [activeLanguage, setActiveLanguageLocal] =
    useState<Language>(reduxActiveLanguage);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState<"mobile" | "web">("mobile");
  const [loadingTemplate, setLoadingTemplate] = useState(false);
  const [templateData, setTemplateData] = useState<any>(null);
  
  // Success Dialog State
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [generatedUrl, setGeneratedUrl] = useState("");

  const [previewFormData, setPreviewFormData] = useState<FormData | null>(null);
  const [baseTemplate, setBaseTemplate] = useState<any>(null);
  const [previewLanguage, setPreviewLanguage] = useState<Language>(activeLanguage);

  const [currentQuestions, setCurrentQuestions] = useState<Question[]>([]);
  const [hasShownRestoreMessage, setHasShownRestoreMessage] = useState(false);
  
  // Delete Question Confirmation Dialog State
  const [deleteConfirmDialog, setDeleteConfirmDialog] = useState<{
    open: boolean;
    questionId: string | null;
    questionText: string;
  }>({
    open: false,
    questionId: null,
    questionText: "",
  });
  
  // Store Formik context for delete confirmation
  const [formikContext, setFormikContext] = useState<{
    values: FormData | null;
    setValues: any;
  }>({
    values: null,
    setValues: null,
  });
  
  // Clear Saved Questions Confirmation Dialog State
  const [clearSavedConfirmDialog, setClearSavedConfirmDialog] = useState(false);

  // Handler to update both local and Redux language state
  const handleLanguageChange = (language: Language) => {
    setActiveLanguageLocal(language);
    dispatch(setActiveLanguage(language));
  };

  // Initialize draft on component mount
  useEffect(() => {
    dispatch(initializeDraft());

    // Show restore message if questions exist
    if (questionsCount > 0 && !hasShownRestoreMessage) {
      openSnackBar(
        `✓ Restored ${questionsCount} saved question${
          questionsCount !== 1 ? "s" : ""
        }. Continue building your questionnaire!`,
        "success",
        4000
      );
      setHasShownRestoreMessage(true);
    }
  }, [dispatch, questionsCount, hasShownRestoreMessage]);

  useEffect(() => {
    // Prioritize location.state, but fallback to Redux if not available
    if (processedFormData) {
      setReceivedFormData(processedFormData);
      console.log("Received form data from navigation:", processedFormData);
      if (
        processedFormData.supported_languages &&
        Array.isArray(processedFormData.supported_languages)
      ) {
        const languages = processedFormData.supported_languages
          .map((code) => LANGUAGE_CODE_TO_ENUM[code])
          .filter(Boolean) as Language[];
        if (languages.length > 0) {
          setSupportedLanguagesLocal(languages);
          setActiveLanguageLocal(languages[0]);
          dispatch(updateSupportedLanguages(languages));
          dispatch(setActiveLanguage(languages[0]));
        }
      }
    } else if (reduxQuestionnaireName && reduxDistributionMediums.length > 0) {
      // Fallback: Load from Redux if returning to page
      const reduxFormData: ReceivedFormData = {
        questionnaire_name: reduxQuestionnaireName,
        supported_languages: reduxSupportedLanguages.map(
          (lang) => LANGUAGE_ENUM_TO_CODE[lang]
        ),
        distribution_medium: reduxDistributionMediums,
        template: reduxTemplate,
      };
      setReceivedFormData(reduxFormData);
      console.log("Loaded form data from Redux:", reduxFormData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    processedFormData,
    reduxQuestionnaireName,
    reduxDistributionMediums,
    reduxTemplate,
  ]);

  const languageOptions = supportedLanguages.map((lang) => ({
    label: LANGUAGE_DISPLAY_NAMES[lang],
    value: lang,
  }));

  // *** THIS IS THE FIX ***
  // Helper to create an object with language keys initialized to an empty string.
  const createInitialLanguageValues = (
    languages: Language[]
  ): Record<Language, string> => {
    return languages.reduce((acc, lang) => {
      acc[lang] = "";
      return acc;
    }, {} as Record<Language, string>);
  };

  // Convert Redux saved questions to Formik Question format
  const convertReduxQuestionsToFormikFormat = (): Question[] => {
    if (!reduxQuestions || reduxQuestions.length === 0) return [];

    return reduxQuestions.map((reduxQ) => {
      const questionText: { [key in Language]?: string } = {};
      supportedLanguages.forEach((lang) => {
        const langKey = lang as keyof typeof reduxQ.questionTitle;
        if (reduxQ.questionTitle[langKey]) {
          questionText[lang] = reduxQ.questionTitle[langKey];
        }
      });

      const options = reduxQ.answerOptions.map((opt, index) => {
        const optionText: { [key in Language]?: string } = {};
        supportedLanguages.forEach((lang) => {
          const langKey = lang as keyof typeof opt.text;
          if (opt.text[langKey]) {
            optionText[lang] = opt.text[langKey];
          }
        });
        return {
          id: `opt${index + 1}_${reduxQ.id}`,
          text: optionText,
          code: opt.code,
        };
      });

      return {
        id: reduxQ.id,
        questionIdentifier: reduxQ.questionIdentifier || reduxQ.id,
        type: reduxQ.questionType as QuestionType,
        required: reduxQ.isRequired,
        text: questionText,
        options,
        category: "Restored Question",
      };
    });
  };

  // Helper to convert Redux survey title/description to Formik format
  const convertReduxSurveyData = (reduxData: {
    en: string;
    si: string;
    ta: string;
  }): Record<Language, string> => {
    const result: Record<Language, string> = {} as Record<Language, string>;
    supportedLanguages.forEach((lang) => {
      const langCode = LANGUAGE_ENUM_TO_CODE[lang];
      result[lang] = reduxData[langCode as "en" | "si" | "ta"] || "";
    });
    return result;
  };

  // Dynamically create initial values based on the supported languages and restore saved questions
  const initialValues: FormData = {
    survey_title:
      reduxSurveyTitle.en || reduxSurveyTitle.si || reduxSurveyTitle.ta
        ? convertReduxSurveyData(reduxSurveyTitle)
        : createInitialLanguageValues(supportedLanguages),
    description:
      reduxDescription.en || reduxDescription.si || reduxDescription.ta
        ? convertReduxSurveyData(reduxDescription)
        : createInitialLanguageValues(supportedLanguages),
    languages: supportedLanguages.reduce((acc, lang) => {
      acc[lang] = true;
      return acc;
    }, {} as Record<Language, boolean>),
    questions: convertReduxQuestionsToFormikFormat(), // Load saved questions from Redux
    settings: reduxSettings || {
      allow_partial_completion: true,
      session_timeout: 60,
      timeout_unit: 'minutes',
      max_retry_attempts: 3,
      require_phone_verification: true,
      thank_you_message: {
        en: "",
        si: "",
        ta: "",
      },
      opt_out_message: {
        en: "",
        si: "",
        ta: "",
      },
    },
  };

  const validationSchema = Yup.object().shape({
    survey_title: Yup.object().shape(
      supportedLanguages.reduce((schema, lang) => {
        schema[lang] = Yup.string().required(
          `${LANGUAGE_DISPLAY_NAMES[lang]} title is required`
        );
        return schema;
      }, {} as Record<Language, Yup.StringSchema>)
    ),
    description: Yup.object().shape(
      supportedLanguages.reduce((schema, lang) => {
        schema[lang] = Yup.string();
        return schema;
      }, {} as Record<Language, Yup.StringSchema>)
    ),
  });

  const generateTemplateData = (
    baseTemp: any,
    formData: FormData,
    lang: Language
  ) => {
    if (!baseTemp || !formData) return null;

    // Transform questions to preview format with optimized type mapping
    const previewQuestions = formData.questions
      .filter((q) => q.text[lang] || q.text[Language.ENGLISH]) // Filter out invalid questions
      .map((q, index) => {
        // Map question types to template-compatible types
        let mappedType: "radio" | "select" | "text" | "checkbox" = "text";
        const qType = q.type.toUpperCase();

        if (qType === "RADIO" || qType === "CONSENT") {
          mappedType = "radio";
        } else if (qType === "CHECKBOX") {
          mappedType = "checkbox";
        } else if (qType === "DROPDOWN") {
          mappedType = "select";
        } else {
          // TEXT, DATE, TIME, NUMBER, etc. -> text input
          mappedType = "text";
        }

        // Extract options only for question types that need them
        const hasOptions = [
          "RADIO",
          "CHECKBOX",
          "DROPDOWN",
          "CONSENT",
        ].includes(qType);
        const options = hasOptions
          ? q.options
              .map(
                (opt) =>
                  opt.text[lang] ||
                  opt.text[Language.ENGLISH] ||
                  ""
              )
              .filter((text) => text.trim() !== "") // Remove empty options
          : [];

        return {
          id: index + 1,
          question: q.text[lang] || q.text[Language.ENGLISH] || "",
          subtext: q.required ? "Required" : undefined,
          type: mappedType,
          required: q.required,
          options: options.length > 0 ? options : undefined,
        };
      });

    // Merge questions AND title/description into template
    return {
      ...baseTemp,
      header: {
        ...baseTemp.header,
        values: {
          ...baseTemp.header?.values,
          title:
            formData.survey_title[lang] ||
            formData.survey_title[Language.ENGLISH] ||
            "Survey Title",
          subtitle:
            formData.description[lang] ||
            formData.description[Language.ENGLISH] ||
            "Survey Description",
        },
      },
      body: {
        ...baseTemp.body,
        values: {
          ...baseTemp.body.values,
          questions: previewQuestions,
        },
      },
    };
  };

  const handlePreview = async (
    mode: "mobile" | "web",
    formData: FormData
  ) => {
    setPreviewMode(mode);
    setLoadingTemplate(true);
    setPreviewOpen(true);
    setPreviewFormData(formData);
    setPreviewLanguage(activeLanguage);
    setCurrentQuestions(formData.questions);

    try {
      const response = await TemplateService.getTemplateById(
        "68c29669868c9c2693fb91a2"
      );
      if (response.isSuccess && response.data) {
        setBaseTemplate(response.data);
        const templateWithQuestions = generateTemplateData(
          response.data,
          formData,
          activeLanguage
        );
        setTemplateData(templateWithQuestions);
      } else {
        openSnackBar("Failed to load template for preview", "error", 3000);
      }
    } catch (error) {
      openSnackBar("Error loading template", "error", 3000);
    } finally {
      setLoadingTemplate(false);
    }
  };

  const handlePreviewLanguageChange = (lang: Language) => {
    setPreviewLanguage(lang);
    if (baseTemplate && previewFormData) {
      const templateWithQuestions = generateTemplateData(
        baseTemplate,
        previewFormData,
        lang
      );
      setTemplateData(templateWithQuestions);
    }
  };

  const handleDragEnd = (result: any, values: FormData, setValues: any) => {
    if (!result.destination) return;
    const items = Array.from(values.questions);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    setValues({ ...values, questions: items });
  };

  const handleDeleteClick = (
    questionId: string,
    questionText: string,
    activeLanguage: Language
  ) => {
    setDeleteConfirmDialog({
      open: true,
      questionId: questionId,
      questionText: questionText || "Untitled Question",
    });
  };

  const confirmDeleteQuestion = () => {
    if (!deleteConfirmDialog.questionId || !formikContext.values || !formikContext.setValues) return;

    formikContext.setValues({
      ...formikContext.values,
      questions: formikContext.values.questions.filter(
        (q) => q.id !== deleteConfirmDialog.questionId
      ),
    });

    // Also remove from Redux
    dispatch(removeQuestionFromRedux(deleteConfirmDialog.questionId));
    openSnackBar("Question removed successfully", "success", 2000);
    
    // Close dialog
    setDeleteConfirmDialog({ open: false, questionId: null, questionText: "" });
  };

  const cancelDeleteQuestion = () => {
    setDeleteConfirmDialog({ open: false, questionId: null, questionText: "" });
  };

  const handleClearSavedClick = () => {
    setClearSavedConfirmDialog(true);
  };

  const confirmClearSaved = () => {
    dispatch(clearQuestionnaire());
    openSnackBar("All saved questions cleared successfully", "success", 2000);
    setClearSavedConfirmDialog(false);
  };

  const cancelClearSaved = () => {
    setClearSavedConfirmDialog(false);
  };

  const handleSubmit = async (
    values: FormData,
    { setSubmitting, validateForm, setTouched }: FormikHelpers<FormData>
  ) => {
    const errors = await validateForm(values);
    if (Object.keys(errors).length > 0) {
      setTouched({
        survey_title: supportedLanguages.reduce(
          (acc, lang) => ({ ...acc, [lang]: true }),
          {}
        ),
      });
      const firstErrorLang = supportedLanguages.find(
        (lang) => errors.survey_title?.[lang]
      );
      if (firstErrorLang) {
        handleLanguageChange(firstErrorLang);
      }
      openSnackBar("Please fill in all required fields.", "warning", 4000);
      setSubmitting(false);
      return;
    }

    // Check if at least one CONSENT question exists
    const hasConsentQuestion = values.questions.some(
      (question) => question.type === QuestionType.CONSENT
    );

    if (!hasConsentQuestion) {
      openSnackBar(
        "At least one CONSENT type question is required.",
        "error",
        5000
      );
      setSubmitting(false);
      return;
    }

    if (onSubmit) onSubmit(values);

    if (!receivedFormData) {
      openSnackBar("Missing initial data. Please start over.", "error", 6000);
      setSubmitting(false);
      return;
    }

    console.log("📝 Formik Values - Settings:", values.settings);
    const payload = transformFormDataToApiFormat(values, receivedFormData);

    try {
      let response;
      if (editingId) {
        response = await updateQuestionnaireById(editingId, payload);
      } else {
        response = await createQuestionnaire(payload);
      }

      if (response.isSuccess) {
        // Clear Redux saved questions after successful creation/update
        dispatch(clearQuestionnaire());
        
        // Show success dialog with actual URL
        if (response.data?.data?.distribution_url) {
          setGeneratedUrl(response.data.data.distribution_url);
        }
        setSuccessDialogOpen(true);
        
      } else {
        openSnackBar(
          response.error || `Failed to ${editingId ? "update" : "create"} questionnaire.`,
          "error",
          6000
        );
      }
    } catch (error) {
      openSnackBar(
        "An unexpected error occurred. Please try again.",
        "error",
        6000
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddQuestion = useCallback(
    (
      newQuestionData: QuestionFormData,
      setValues: (values: FormData) => void,
      values: FormData
    ) => {
      const newQuestionId = `q${Date.now()}`;
      const questionText: { [key in Language]?: string } = {};
      supportedLanguages.forEach((lang) => {
        const langKey = lang as keyof typeof newQuestionData.questionTitle;
        if (newQuestionData.questionTitle[langKey]) {
          questionText[lang] = newQuestionData.questionTitle[langKey];
        }
      });
      const options = newQuestionData.answerOptions.map((opt, index) => {
        const optionText: { [key in Language]?: string } = {};
        supportedLanguages.forEach((lang) => {
          const langKey = lang as keyof typeof opt.text;
          if (opt.text[langKey]) {
            optionText[lang] = opt.text[langKey];
          }
        });
        return {
          id: `opt${index + 1}_${newQuestionId}`,
          text: optionText,
          code: opt.code,
        };
      });
      const newQuestion: Question = {
        id: newQuestionId,
        questionIdentifier: newQuestionData.questionIdentifier || newQuestionId,
        type: newQuestionData.questionType as QuestionType,
        required: newQuestionData.isRequired,
        text: questionText,
        options,
        minValue: newQuestionData.minValue,
        maxValue: newQuestionData.maxValue,
        allowMultiple: newQuestionData.allowMultiple,
        fileTypes: newQuestionData.fileTypes,
        category: "New Question",
      };

      // Update Formik state
      setValues({ ...values, questions: [...values.questions, newQuestion] });

      // Also save to Redux (auto-persisted to localStorage)
      dispatch(
        addQuestion({
          questionIdentifier: newQuestion.questionIdentifier,
          questionType: newQuestion.type,
          questionTitle: {
            english: questionText[Language.ENGLISH] || "",
            sinhala: questionText[Language.SINHALA] || "",
            tamil: questionText[Language.TAMIL] || "",
          },
          isRequired: newQuestion.required,
          answerOptions: newQuestionData.answerOptions,
        })
      );

      openSnackBar(
        `Question added successfully! (${questionsCount + 1} total)`,
        "success",
        2000
      );
    },
    [supportedLanguages, dispatch, questionsCount]
  );

  // --- The rest of the component is unchanged ---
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

      case QuestionType.CONSENT:
        return (
          <Box
            sx={{
              p: 2,
              backgroundColor: "#f3e8ff",
              borderRadius: "8px",
              border: "2px solid #8b5cf6",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", mb: 1.5 }}>
              <Typography
                variant="caption"
                sx={{
                  color: "white",
                  px: 1.5,
                  py: 0.5,
                  borderRadius: "4px",
                  fontWeight: "bold",
                  fontSize: "0.7rem",
                }}
              >
                CONSENT QUESTION
              </Typography>
            </Box>
            <RadioGroup>
              <FormControlLabel
                value="yes"
                control={<Radio disabled sx={{ color: "#8b5cf6" }} />}
                label={
                  <Typography variant="body2" fontWeight={500}>
                    {question.options[0]?.text[activeLanguage] || "Yes"}
                  </Typography>
                }
              />
              <FormControlLabel
                value="no"
                control={<Radio disabled sx={{ color: "#8b5cf6" }} />}
                label={
                  <Typography variant="body2" fontWeight={500}>
                    {question.options[1]?.text[activeLanguage] || "No"}
                  </Typography>
                }
              />
            </RadioGroup>
          </Box>
        );

      default:
        return null;
    }
  };

  const transformFormDataToApiFormat = (
    formData: FormData,
    receivedFormData: ReceivedFormData
  ): any => {
    const languageCodes = Object.keys(formData.languages)
      .filter((lang) => formData.languages[lang as Language])
      .map((lang) => LANGUAGE_ENUM_TO_CODE[lang as Language]);

    const transformedQuestions = formData.questions.map((question, index) => {
      const questionText: Record<string, string> = {};
      Object.entries(question.text).forEach(([lang, text]) => {
        const langCode = LANGUAGE_ENUM_TO_CODE[lang as Language];
        if (text) {
          questionText[langCode] = text;
        }
      });

      const options = question.options.map((option, optIndex) => {
        const optionText: Record<string, string> = {};
        Object.entries(option.text).forEach(([lang, text]) => {
          const langCode = LANGUAGE_ENUM_TO_CODE[lang as Language];
          if (text) {
            optionText[langCode] = text;
          }
        });

        return {
          option_text: optionText,
          value: option.code,
          order_index: optIndex + 1,
        };
      });

      const questionType = mapQuestionTypeToApi(question.type);

      return {
        question_text: questionText,
        question_type: questionType,
        identifier: question.questionIdentifier,
        is_required: question.required,
        order_index: index + 1,
        options: options,
      };
    });

    const transformedData = {
      questionnaire_name:
        receivedFormData?.questionnaire_name || "New Questionnaire",
      survey_title: mapLanguageObjectToCodeFormat(formData.survey_title),
      description: mapLanguageObjectToCodeFormat(formData.description),

      distribution_mediums: receivedFormData?.distribution_medium || [
        "WHATSAPP",
      ],
      supported_languages: languageCodes,
      template_id: "68c29669868c9c2693fb91a2",

      settings: {
        allow_partial_completion: formData.settings.allow_partial_completion,
        session_timeout: formData.settings.session_timeout,
        max_retry_attempts: formData.settings.max_retry_attempts,
        require_phone_verification: formData.settings.require_phone_verification,
        thank_you_message: Object.fromEntries(
          Object.entries(formData.settings.thank_you_message).filter(([_, value]) => value && value.trim() !== '')
        ),
        opt_out_message: Object.fromEntries(
          Object.entries(formData.settings.opt_out_message).filter(([_, value]) => value && value.trim() !== '')
        ),
      },

      questions: transformedQuestions,
    };

    console.log("🚀 API Payload - Settings:", transformedData.settings);
    console.log("🚀 Full API Payload:", transformedData);

    return transformedData;
  };

  const mapLanguageObjectToCodeFormat = (obj: {
    [key in Language]?: string;
  }): Record<string, string> => {
    const result: Record<string, string> = {};
    Object.entries(obj).forEach(([lang, text]) => {
      const langCode = LANGUAGE_ENUM_TO_CODE[lang as Language];
      if (text) {
        result[langCode] = text;
      }
    });
    return result;
  };

  const mapQuestionTypeToApi = (type: QuestionType): string => {
    const typeMap: Record<QuestionType, string> = {
      [QuestionType.TEXT]: "TEXT_FIELD",
      [QuestionType.SINGLE_CHOICE]: "RADIO",
      [QuestionType.DROPDOWN]: "DROPDOWN",
      [QuestionType.CHECKBOXES]: "CHECKBOX",
      [QuestionType.DATE]: "DATE_PICKER",
      [QuestionType.TIME]: "TIME_PICKER",
      [QuestionType.NUMBER]: "NUMBER",
      [QuestionType.CONSENT]: "CONSENT",
    };

    return typeMap[type];
  };

  return (
    <Grid container spacing={2} sx={{ fontFamily: "inter" }}>
      {/* Auto-save Status Indicator */}
      {questionsCount > 0 && (
        <Grid item xs={12}>
          <Box
            sx={{
              p: 1.5,
              backgroundColor: "#e8f5e9",
              borderRadius: 1,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              border: "1px solid #a5d6a7",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CheckCircleOutlineIcon sx={{ color: "#2e7d32", fontSize: 20 }} />
              <Typography variant="body2" fontWeight={500} color="success.dark">
                💾 {questionsCount} question{questionsCount !== 1 ? "s" : ""}{" "}
                saved locally
              </Typography>
              {lastSaved && (
                <Typography variant="caption" color="text.secondary">
                  • Last saved: {new Date(lastSaved).toLocaleTimeString()}
                </Typography>
              )}
            </Box>
            <Button
              size="small"
              onClick={handleClearSavedClick}
              sx={{
                textTransform: "none",
                color: "error.main",
                "&:hover": { backgroundColor: "error.lighter" },
              }}
            >
              Clear Saved
            </Button>
          </Box>
        </Grid>
      )}

      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({
          values,
          resetForm,
          setValues,
          setFieldValue,
          errors,
          touched,
          isSubmitting,
          isValid,
          dirty,
        }) => {
          // Store formik context for delete confirmation dialog
          React.useEffect(() => {
            setFormikContext({ values, setValues });
          }, [values, setValues]);

          // Allow create if: form is valid AND (form is dirty OR has questions from Redux)
          const hasContent = values.questions.length > 0 || dirty;
          const isCreateDisabled = !isValid || !hasContent || isSubmitting;

          return (
            <>
              <Grid item xs={8}>
                <Paper elevation={3} sx={{ p: 4 }}>
                  {/* Back and Preview Buttons */}
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 3,
                    }}
                  >
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<ArrowBackIcon />}
                      onClick={() =>
                        navigate("/questionnaires/new-questionnaire", {
                          state: { fromBack: true },
                        })
                      }
                      sx={{
                        textTransform: "none",
                        borderColor: "#d1d5db",
                        color: "#6b7280",
                        "&:hover": {
                          borderColor: "#9ca3af",
                          backgroundColor: "#f9fafb",
                        },
                      }}
                    >
                      Back
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<DesktopWindowsIcon />}
                      onClick={() => handlePreview("web", values)}
                      sx={{
                        textTransform: "none",
                        borderColor: "#8a38f5",
                        color: "#8a38f5",
                        "&:hover": {
                          borderColor: "#7c2fd6",
                          backgroundColor: "#f3e8ff",
                        },
                      }}
                    >
                      Preview
                    </Button>
                  </Box>

                  <Form>
                    {/* Language Navigation */}
                    {supportedLanguages.length > 0 && (
                      <LanguageTabs
                        options={languageOptions}
                        activeValue={activeLanguage}
                        onChange={(value) =>
                          handleLanguageChange(value as Language)
                        }
                      />
                    )}

                    {/* Render individual text fields with validation */}
                    {supportedLanguages.map((lang) => (
                      <Box
                        key={lang}
                        style={{
                          display: activeLanguage === lang ? "block" : "none",
                        }}
                      >
                        {/* Survey Title */}
                        <Box mb={3}>
                          <Typography variant="subtitle1" gutterBottom>
                            Survey Title
                          </Typography>
                          <TextFieldWrapper
                            name={`survey_title.${lang}`}
                            fullWidth
                            placeholder={`Enter survey title in ${LANGUAGE_DISPLAY_NAMES[lang]}`}
                            size="small"
                            error={
                              touched.survey_title?.[lang] &&
                              Boolean(errors.survey_title?.[lang])
                            }
                            helperText={
                              touched.survey_title?.[lang] &&
                              errors.survey_title?.[lang]
                            }
                            onChange={(e: any) => {
                              // Update Formik
                              const event =
                                e as React.ChangeEvent<HTMLInputElement>;
                              setFieldValue(
                                `survey_title.${lang}`,
                                event.target.value
                              );
                              // Save to Redux (auto-persisted)
                              const langCode = LANGUAGE_ENUM_TO_CODE[lang] as
                                | "en"
                                | "si"
                                | "ta";
                              dispatch(
                                updateSurveyTitle({
                                  lang: langCode,
                                  value: event.target.value,
                                })
                              );
                            }}
                          />
                        </Box>

                        {/* Description */}
                        <Box mb={3}>
                          <Typography variant="subtitle1" gutterBottom>
                            Description
                          </Typography>
                          <TextFieldWrapper
                            name={`description.${lang}`}
                            fullWidth
                            multiline
                            rows={2}
                            placeholder={`Enter survey description in ${LANGUAGE_DISPLAY_NAMES[lang]}`}
                            size="small"
                            error={
                              touched.description?.[lang] &&
                              Boolean(errors.description?.[lang])
                            }
                            helperText={
                              touched.description?.[lang] &&
                              errors.description?.[lang]
                            }
                            onChange={(e: any) => {
                              // Update Formik
                              const event =
                                e as React.ChangeEvent<HTMLInputElement>;
                              setFieldValue(
                                `description.${lang}`,
                                event.target.value
                              );
                              // Save to Redux (auto-persisted)
                              const langCode = LANGUAGE_ENUM_TO_CODE[lang] as
                                | "en"
                                | "si"
                                | "ta";
                              dispatch(
                                updateDescription({
                                  lang: langCode,
                                  value: event.target.value,
                                })
                              );
                            }}
                          />
                        </Box>
                      </Box>
                    ))}

                    {/* Settings Section */}
                    <Box mb={4} mt={4}>
                      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
                        Questionnaire Settings
                      </Typography>
                      
                      
                      {/* Session Timeout */}
                      <Box mb={3}>
                        <Typography variant="subtitle1" gutterBottom>
                          Session Timeout
                        </Typography>
                        <Box display="flex" gap={2}>
                          <TextField
                            type="number"
                            size="small"
                            value={(() => {
                              const minutes = values.settings.session_timeout;
                              // Convert from minutes to selected unit for display
                              if (values.settings.timeout_unit === 'hours') {
                                return Math.round(minutes / 60);
                              } else if (values.settings.timeout_unit === 'days') {
                                return Math.round(minutes / (60 * 24));
                              }
                              return minutes; // minutes
                            })()}
                            onChange={(e) => {
                              const inputValue = parseInt(e.target.value) || 1;
                              const unit = values.settings.timeout_unit || 'minutes';
                              
                              // Convert to minutes based on selected unit
                              let newValueInMinutes = inputValue;
                              if (unit === 'hours') {
                                newValueInMinutes = inputValue * 60;
                              } else if (unit === 'days') {
                                newValueInMinutes = inputValue * 60 * 24;
                              }
                              
                              setFieldValue("settings.session_timeout", newValueInMinutes);
                              dispatch(updateSettings({ session_timeout: newValueInMinutes }));
                            }}
                            InputProps={{ inputProps: { min: 1 } }}
                            sx={{ flex: 1 }}
                          />
                          <Select
                            size="small"
                            value={values.settings.timeout_unit || 'minutes'}
                            onChange={(e) => {
                              const newUnit = e.target.value as 'minutes' | 'hours' | 'days';
                              setFieldValue("settings.timeout_unit", newUnit);
                              dispatch(updateSettings({ timeout_unit: newUnit }));
                            }}
                            sx={{ minWidth: 120 }}
                          >
                            <MenuItem value="minutes">Minutes</MenuItem>
                            <MenuItem value="hours">Hours</MenuItem>
                            <MenuItem value="days">Days</MenuItem>
                          </Select>
                        </Box>
                      </Box>

                      {/* Thank You Message */}
                      {supportedLanguages.map((lang) => (
                        <Box
                          key={`settings_messages_${lang}`}
                          style={{
                            display: activeLanguage === lang ? "block" : "none",
                          }}
                        >
                          {/* Thank You Message */}
                          <Box mb={3}>
                            <Typography variant="subtitle1" gutterBottom>
                              Thank You Message
                            </Typography>
                            <TextFieldWrapper
                              name={`settings.thank_you_message.${LANGUAGE_ENUM_TO_CODE[lang]}`}
                              fullWidth
                              multiline
                              rows={2}
                              placeholder={`Enter thank you message in ${LANGUAGE_DISPLAY_NAMES[lang]}`}
                              size="small"
                              onChange={(e: any) => {
                                const event = e as React.ChangeEvent<HTMLInputElement>;
                                const langCode = LANGUAGE_ENUM_TO_CODE[lang] as "en" | "si" | "ta";
                                setFieldValue(`settings.thank_you_message.${langCode}`, event.target.value);
                                dispatch(updateThankYouMessage({
                                  lang: langCode,
                                  value: event.target.value,
                                }));
                              }}
                            />
                          </Box>

                          {/* Opt Out Message */}
                          <Box mb={3}>
                            <Typography variant="subtitle1" gutterBottom>
                              Opt Out Message
                            </Typography>
                            <TextFieldWrapper
                              name={`settings.opt_out_message.${LANGUAGE_ENUM_TO_CODE[lang]}`}
                              fullWidth
                              multiline
                              rows={2}
                              placeholder={`Enter opt out message in ${LANGUAGE_DISPLAY_NAMES[lang]}`}
                              size="small"
                              onChange={(e: any) => {
                                const event = e as React.ChangeEvent<HTMLInputElement>;
                                const langCode = LANGUAGE_ENUM_TO_CODE[lang] as "en" | "si" | "ta";
                                setFieldValue(`settings.opt_out_message.${langCode}`, event.target.value);
                                dispatch(updateOptOutMessage({
                                  lang: langCode,
                                  value: event.target.value,
                                }));
                              }}
                            />
                          </Box>
                        </Box>
                      ))}
                    </Box>

                    {/* Questions Section (No changes here) */}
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
                                        <Paper
                                          elevation={1}
                                          sx={{
                                            p: 3,
                                            borderLeft: "4px solid",
                                            borderColor:
                                              question.type ===
                                              QuestionType.CONSENT
                                                ? "#8b5cf6"
                                                : "#8a38f5",
                                            backgroundColor:
                                              question.type ===
                                              QuestionType.CONSENT
                                                ? "#faf5ff"
                                                : "#f5f8ff",
                                          }}
                                        >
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
                                              <Typography variant="h2">
                                                {question.text[
                                                  activeLanguage
                                                ] || ""}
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
                                            <IconButton
                                              color="error"
                                              onClick={() =>
                                                handleDeleteClick(
                                                  question.id,
                                                  question.text[activeLanguage] || "",
                                                  activeLanguage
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
                        disabled={isSubmitting}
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
                        startIcon={
                          isSubmitting ? (
                            <CircularProgress size={20} color="inherit" />
                          ) : (
                            <CheckCircleOutlineIcon />
                          )
                        }
                        variant="contained"
                        type="submit"
                        disabled={isCreateDisabled}
                        sx={{
                          backgroundColor: "#10b981",
                          "&:hover": { backgroundColor: "#059669" },
                          borderRadius: "5px",
                          minWidth: "210px", // Prevents layout shift
                        }}
                      >
                        {isSubmitting ? (editingId ? "Updating..." : "Creating...") : (editingId ? "Update Questionnaire" : "Create Questionnaire")}
                      </Button>
                    </Box>
                  </Form>
                </Paper>
              </Grid>

              {/* Add the AddNewQuestion component */}
              <Grid item xs={4}>
                <AddNewQuestion
                  onQuestionAdded={(newQuestion) => {
                    handleAddQuestion(newQuestion, setValues, values);
                  }}
                  supportedLanguages={supportedLanguages}
                  activeLanguage={activeLanguage}
                  onLanguageChange={handleLanguageChange}
                />
              </Grid>
            </>
          );
        }}
      </Formik>

      {/* Preview Dialog */}
      <Dialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            height: "95vh",
            maxHeight: "95vh",
          },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Box sx={{ display: "flex", borderRadius: 1, overflow: "hidden" ,mx:"auto"}}>
            {languageOptions.map((option, index) => {
              const isFirst = index === 0;
              const isLast = index === languageOptions.length - 1;
              const isActive = previewLanguage === option.value;

              return (
                <Button
                  key={option.value}
                  onClick={() =>
                    handlePreviewLanguageChange(option.value as Language)
                  }
                  sx={{
                    color: "black",
                    textTransform: "none",
                    borderRadius: isFirst
                      ? "8px 0 0 8px"
                      : isLast
                      ? "0 8px 8px 0"
                      : 0,
                    fontWeight: 600,
                    px: 3,
                    fontSize: "1rem",
                    border: "1px solid",
                    borderColor: "divider",
                    ml: index > 0 ? "-1px" : 0,
                    backgroundColor: isActive ? "#6366f120" : "inherit",
                    minWidth: "auto",
                  }}
                >
                  {option.label}
                </Button>
              );
            })}
          </Box>
          <IconButton
            onClick={() => setPreviewOpen(false)}
            sx={{
              color: "text.secondary",
              "&:hover": {
                color: "error.main",
                backgroundColor: "error.lighter",
              },
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 0, overflow: "auto", height: "100%" }}>
          {loadingTemplate ? (
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              height="100%"
            >
              <CircularProgress />
            </Box>
          ) : templateData ? (
            <QuizTemplatePreview templateData={templateData} />
          ) : (
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              height="100%"
            >
              <Typography color="error">Failed to load template</Typography>
            </Box>
          )}
        </DialogContent>
      </Dialog>

      {/* Success Dialog */}
      <Dialog
        open={successDialogOpen}
        onClose={() => setSuccessDialogOpen(false)}
        maxWidth="sm"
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
          {/* Success Icon Circle */}
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: "50%",
              border: "4px solid #10b981",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 24px",
              backgroundColor: "#d1fae5",
            }}
          >
            <CheckCircleOutlineIcon
              sx={{
                fontSize: 48,
                color: "#10b981",
              }}
            />
          </Box>

          {/* Title */}
          <Typography
            variant="h5"
            fontWeight={600}
            gutterBottom
            sx={{ color: "#1f2937", mb: 2 }}
          >
            {editingId ? "Questionnaire Updated!" : "Questionnaire Created!"}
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
            Your questionnaire is ready. Share the link below:
          </Typography>

          {/* Link Box */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#f3e8ff",
              p: 2,
              borderRadius: 2,
              border: "2px solid #8a38f5",
              mx: 2,
            }}
          >
            <Typography
              variant="body2"
              sx={{
                flexGrow: 1,
                fontFamily: "monospace",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                mr: 1,
                textAlign: "left",
                color: "#1f2937",
                fontWeight: 500,
                fontSize: "0.875rem",
              }}
            >
              {generatedUrl}
            </Typography>
            <IconButton
              onClick={() => {
                navigator.clipboard.writeText(generatedUrl);
                openSnackBar("Link copied to clipboard!", "success", 2000);
              }}
              size="small"
              sx={{
                color: "#8a38f5",
                backgroundColor: "#fff",
                border: "1px solid #8a38f5",
                "&:hover": {
                  backgroundColor: "#f3e8ff",
                  borderColor: "#7c2fd6",
                },
              }}
            >
              <ContentCopyIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>

        {/* Actions */}
        <DialogActions
          sx={{
            px: 3,
            pb: 3,
            pt: 2,
            gap: 2,
            justifyContent: "center",
          }}
        >
          <Button
            startIcon={<ShareIcon />}
            variant="contained"
            onClick={() => {
              if (navigator.share) {
                navigator
                  .share({
                    title: "Survey Link",
                    url: generatedUrl,
                  })
                  .catch(console.error);
              } else {
                openSnackBar(
                  "Share feature not supported on this device",
                  "info",
                  2000
                );
              }
            }}
            sx={{
              borderRadius: 1.5,
              textTransform: "none",
              px: 4,
              py: 1.25,
              fontSize: "0.95rem",
              fontWeight: 500,
              backgroundColor: "#9ca3af",
              color: "#fff",
              minWidth: 110,
              "&:hover": {
                backgroundColor: "#6b7280",
              },
            }}
          >
            Share
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              setSuccessDialogOpen(false);
              navigate("/reports/home");
            }}
            sx={{
              borderRadius: 1.5,
              textTransform: "none",
              px: 4,
              py: 1.25,
              fontSize: "0.95rem",
              fontWeight: 500,
              backgroundColor: "#10b981",
              color: "#fff",
              minWidth: 110,
              "&:hover": { backgroundColor: "#059669" },
            }}
          >
            Done
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Question Confirmation Dialog */}
      <Dialog
        open={deleteConfirmDialog.open}
        onClose={cancelDeleteQuestion}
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
          {/* Warning Icon Circle */}
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: "50%",
              border: "4px solid #ef4444",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 24px",
              backgroundColor: "#fee2e2",
            }}
          >
            <DeleteOutlineIcon
              sx={{
                fontSize: 48,
                color: "#ef4444",
              }}
            />
          </Box>

          {/* Title */}
          <Typography
            variant="h5"
            fontWeight={600}
            gutterBottom
            sx={{ color: "#1f2937", mb: 2 }}
          >
            Delete Question?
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
            Are you sure you want to delete{" "}
            <Box
              component="span"
              sx={{
                fontWeight: 600,
                color: "#1f2937",
              }}
            >
              "{deleteConfirmDialog.questionText}"
            </Box>
            ? This action cannot be undone.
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
            onClick={cancelDeleteQuestion}
            sx={{
              borderRadius: 1.5,
              textTransform: "none",
              px: 4,
              py: 1.25,
              fontSize: "0.95rem",
              fontWeight: 500,
              backgroundColor: "#9ca3af",
              color: "#fff",
              minWidth: 110,
              "&:hover": {
                backgroundColor: "#6b7280",
              },
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={confirmDeleteQuestion}
            sx={{
              borderRadius: 1.5,
              textTransform: "none",
              px: 4,
              py: 1.25,
              fontSize: "0.95rem",
              fontWeight: 500,
              backgroundColor: "#ef4444",
              color: "#fff",
              minWidth: 110,
              "&:hover": {
                backgroundColor: "#dc2626",
              },
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Clear Saved Questions Confirmation Dialog */}
      <Dialog
        open={clearSavedConfirmDialog}
        onClose={cancelClearSaved}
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
          {/* Warning Icon Circle */}
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: "50%",
              border: "4px solid #ef4444",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 24px",
              backgroundColor: "#fee2e2",
            }}
          >
            <DeleteOutlineIcon
              sx={{
                fontSize: 48,
                color: "#ef4444",
              }}
            />
          </Box>

          {/* Title */}
          <Typography
            variant="h5"
            fontWeight={600}
            gutterBottom
            sx={{ color: "#1f2937", mb: 2 }}
          >
            Clear All Saved Questions?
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
            Are you sure you want to clear all{" "}
            <Box
              component="span"
              sx={{
                fontWeight: 600,
                color: "#ef4444",
              }}
            >
              {questionsCount} saved question{questionsCount !== 1 ? "s" : ""}
            </Box>
            ? This action cannot be undone and all your progress will be lost.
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
            onClick={cancelClearSaved}
            sx={{
              borderRadius: 1.5,
              textTransform: "none",
              px: 4,
              py: 1.25,
              fontSize: "0.95rem",
              fontWeight: 500,
              backgroundColor: "#9ca3af",
              color: "#fff",
              minWidth: 110,
              "&:hover": {
                backgroundColor: "#6b7280",
              },
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={confirmClearSaved}
            sx={{
              borderRadius: 1.5,
              textTransform: "none",
              px: 4,
              py: 1.25,
              fontSize: "0.95rem",
              fontWeight: 500,
              backgroundColor: "#ef4444",
              color: "#fff",
              minWidth: 110,
              "&:hover": {
                backgroundColor: "#dc2626",
              },
            }}
          >
            Clear All
          </Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
};

export default QuestionnaireBuilder;
