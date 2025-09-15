import * as api from "../api";

/**
 * Service function to create a questionnaire with error handling
 * @param {Object} formData - The questionnaire data to submit
 * @returns {Object} - Object containing success status and data or error
 */
export async function createQuestionnaire(formData) {
  try {
    const response = await api.createQuestionnaire(formData);

    // Check if response exists and has data property before accessing it
    if (response && response.data) {
      return {
        isSuccess: true,
        data: response.data,
      };
    } else {
      // Handle the case where response exists but doesn't have data property
      return {
        isSuccess: true,
        data: response || {}, // Return the response object or an empty object if response is null
      };
    }
  } catch (error: any) {
    console.error("Failed to create questionnaire:", error);
    return {
      isSuccess: false,
      error:
        error?.response?.data || error?.message || "Unknown error occurred",
    };
  }
}
