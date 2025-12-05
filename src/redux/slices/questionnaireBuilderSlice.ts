import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// Types
export enum Language {
  ENGLISH = "english",
  SINHALA = "sinhala",
  TAMIL = "tamil",
}

export interface QuestionOption {
  text: {
    english: string;
    sinhala: string;
    tamil: string;
  };
  code: string;
}

export interface Question {
  id: string; // Unique ID for each question
  questionIdentifier?: string;
  questionType: string;
  questionTitle: {
    english: string;
    sinhala: string;
    tamil: string;
  };
  isRequired: boolean;
  answerOptions: QuestionOption[];
  createdAt: number; // Timestamp
}

export interface QuestionnaireSettings {
  allow_partial_completion: boolean;
  session_timeout: number; // in minutes
  timeout_unit?: 'minutes' | 'hours' | 'days'; // UI display unit
  max_retry_attempts: number;
  require_phone_verification: boolean;
  thank_you_message: {
    en: string;
    si: string;
    ta: string;
  };
  opt_out_message: {
    en: string;
    si: string;
    ta: string;
  };
}

export interface QuestionnaireFormData {
  questionnaireName: string; // From first step
  distributionMediums: string[]; // From first step (e.g., ['WHATSAPP', 'WEB'])
  template: string; // From first step (e.g., 'template01')
  surveyTitle: {
    en: string;
    si: string;
    ta: string;
  };
  description: {
    en: string;
    si: string;
    ta: string;
  };
  supportedLanguages: Language[];
  questions: Question[];
  settings: QuestionnaireSettings;
}

interface QuestionnaireBuilderState {
  formData: QuestionnaireFormData;
  activeLanguage: Language;
  hasUnsavedChanges: boolean;
  lastSaved: number | null;
  isAutoSaving: boolean;
  draftId: string | null; // Track current draft
  editingId: string | null; // Track if we are editing an existing questionnaire
}

// Initial state
const initialState: QuestionnaireBuilderState = {
  formData: {
    questionnaireName: "",
    distributionMediums: [],
    template: "",
    surveyTitle: { en: "", si: "", ta: "" },
    description: { en: "", si: "", ta: "" },
    supportedLanguages: [Language.ENGLISH, Language.SINHALA, Language.TAMIL],
    questions: [],
    settings: {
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
  },
  activeLanguage: Language.ENGLISH,
  hasUnsavedChanges: false,
  lastSaved: null,
  isAutoSaving: false,
  draftId: null,
  editingId: null,
};

// Helper function to generate unique ID
const generateId = () => `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// Slice
const questionnaireBuilderSlice = createSlice({
  name: 'questionnaireBuilder',
  initialState,
  reducers: {
    // Initialize or resume draft
    initializeDraft: (state, action: PayloadAction<string | undefined>) => {
      if (!state.draftId) {
        state.draftId = action.payload || generateId();
      }
    },

    // Save questionnaire metadata from first step
    saveQuestionnaireMetadata: (state, action: PayloadAction<{
      questionnaireName: string;
      distributionMediums: string[];
      template: string;
      supportedLanguages: Language[];
    }>) => {
      const { questionnaireName, distributionMediums, template, supportedLanguages } = action.payload;
      state.formData.questionnaireName = questionnaireName;
      state.formData.distributionMediums = distributionMediums;
      state.formData.template = template;
      state.formData.supportedLanguages = supportedLanguages;
      state.hasUnsavedChanges = true;
      state.lastSaved = Date.now();
    },

    // Update survey title
    updateSurveyTitle: (state, action: PayloadAction<{ lang: 'en' | 'si' | 'ta'; value: string }>) => {
      const { lang, value } = action.payload;
      state.formData.surveyTitle[lang] = value;
      state.hasUnsavedChanges = true;
      state.lastSaved = Date.now();
    },

    // Update description
    updateDescription: (state, action: PayloadAction<{ lang: 'en' | 'si' | 'ta'; value: string }>) => {
      const { lang, value } = action.payload;
      state.formData.description[lang] = value;
      state.hasUnsavedChanges = true;
      state.lastSaved = Date.now();
    },

    // Add a new question (auto-save immediately)
    addQuestion: (state, action: PayloadAction<Omit<Question, 'id' | 'createdAt'>>) => {
      const newQuestion: Question = {
        ...action.payload,
        id: generateId(),
        createdAt: Date.now(),
      };
      state.formData.questions.push(newQuestion);
      state.hasUnsavedChanges = true;
      state.lastSaved = Date.now();
      state.isAutoSaving = false;
    },

    // Update a specific question
    updateQuestion: (state, action: PayloadAction<{ id: string; updates: Partial<Question> }>) => {
      const { id, updates } = action.payload;
      const questionIndex = state.formData.questions.findIndex(q => q.id === id);
      if (questionIndex !== -1) {
        state.formData.questions[questionIndex] = {
          ...state.formData.questions[questionIndex],
          ...updates,
        };
        state.hasUnsavedChanges = true;
      }
    },

    // Remove a question
    removeQuestion: (state, action: PayloadAction<string>) => {
      state.formData.questions = state.formData.questions.filter(q => q.id !== action.payload);
      state.hasUnsavedChanges = true;
      state.lastSaved = Date.now();
    },

    // Reorder questions (drag and drop)
    reorderQuestions: (state, action: PayloadAction<{ fromIndex: number; toIndex: number }>) => {
      const { fromIndex, toIndex } = action.payload;
      const [movedQuestion] = state.formData.questions.splice(fromIndex, 1);
      state.formData.questions.splice(toIndex, 0, movedQuestion);
      state.hasUnsavedChanges = true;
    },

    // Update supported languages
    updateSupportedLanguages: (state, action: PayloadAction<Language[]>) => {
      state.formData.supportedLanguages = action.payload;
      state.hasUnsavedChanges = true;
    },

    // Update settings
    updateSettings: (state, action: PayloadAction<Partial<QuestionnaireSettings>>) => {
      state.formData.settings = {
        ...state.formData.settings,
        ...action.payload,
      };
      state.hasUnsavedChanges = true;
      state.lastSaved = Date.now();
    },

    // Update thank you message
    updateThankYouMessage: (state, action: PayloadAction<{ lang: 'en' | 'si' | 'ta'; value: string }>) => {
      const { lang, value } = action.payload;
      state.formData.settings.thank_you_message[lang] = value;
      state.hasUnsavedChanges = true;
      state.lastSaved = Date.now();
    },

    // Update opt out message
    updateOptOutMessage: (state, action: PayloadAction<{ lang: 'en' | 'si' | 'ta'; value: string }>) => {
      const { lang, value } = action.payload;
      state.formData.settings.opt_out_message[lang] = value;
      state.hasUnsavedChanges = true;
      state.lastSaved = Date.now();
    },

    // Update active language
    setActiveLanguage: (state, action: PayloadAction<Language>) => {
      state.activeLanguage = action.payload;
    },

    // Mark as saved (called after persistence completes)
    markAsSaved: (state) => {
      state.hasUnsavedChanges = false;
      state.lastSaved = Date.now();
      state.isAutoSaving = false;
    },

    // Set auto-saving state
    setAutoSaving: (state, action: PayloadAction<boolean>) => {
      state.isAutoSaving = action.payload;
    },

    // Clear all questionnaire data (after successful API submission or user action)
    clearQuestionnaire: () => {
      return initialState;
    },

    // Load existing data (when returning to the page)
    loadQuestionnaireData: (state, action: PayloadAction<QuestionnaireBuilderState>) => {
      return action.payload;
    },
  },
});

// Actions
export const {
  initializeDraft,
  saveQuestionnaireMetadata,
  updateSurveyTitle,
  updateDescription,
  addQuestion,
  updateQuestion,
  removeQuestion,
  reorderQuestions,
  updateSupportedLanguages,
  updateSettings,
  updateThankYouMessage,
  updateOptOutMessage,
  setActiveLanguage,
  markAsSaved,
  setAutoSaving,
  clearQuestionnaire,
  loadQuestionnaireData,
} = questionnaireBuilderSlice.actions;

// Selectors
export const selectQuestionnaireBuilder = (state: any) => 
  state.questionnaireBuilder;

export const selectFormData = (state: any) => 
  state.questionnaireBuilder.formData;

export const selectQuestions = (state: any) => 
  state.questionnaireBuilder.formData.questions;

export const selectQuestionsCount = (state: any) => 
  state.questionnaireBuilder.formData.questions.length;

export const selectSupportedLanguages = (state: any) => 
  state.questionnaireBuilder.formData.supportedLanguages;

export const selectActiveLanguage = (state: any) => 
  state.questionnaireBuilder.activeLanguage;

export const selectHasUnsavedChanges = (state: any) => 
  state.questionnaireBuilder.hasUnsavedChanges;

export const selectIsAutoSaving = (state: any) => 
  state.questionnaireBuilder.isAutoSaving;

export const selectLastSaved = (state: any) => 
  state.questionnaireBuilder.lastSaved;

export const selectDraftId = (state: any) => 
  state.questionnaireBuilder.draftId;

export const selectEditingId = (state: any) => 
  state.questionnaireBuilder.editingId;

export const selectQuestionnaireName = (state: any) => 
  state.questionnaireBuilder.formData.questionnaireName;

export const selectDistributionMediums = (state: any) => 
  state.questionnaireBuilder.formData.distributionMediums;

export const selectTemplate = (state: any) => 
  state.questionnaireBuilder.formData.template;

export const selectSurveyTitle = (state: any) => 
  state.questionnaireBuilder.formData.surveyTitle;

export const selectDescription = (state: any) => 
  state.questionnaireBuilder.formData.description;

export const selectSettings = (state: any) => 
  state.questionnaireBuilder.formData.settings;

export default questionnaireBuilderSlice.reducer;
