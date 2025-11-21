import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { decrypt } from "../../utils/utils";
import {
  Box,
  Typography,
  Button,
  Grid,
  useTheme,
  TextField,
  Radio,
  RadioGroup,
  FormControlLabel,
  Checkbox,
  FormGroup,
  MenuItem,
  Select,
  FormControl,
  LinearProgress,
  alpha,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { submitWebResponse } from "../../assets/api";
import { Formik, Form } from "formik";
import { templateStyle } from "../../assets/api/template";
import site_landing_light from "../../assets/images/adgree.png";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

const PreviewContainer = styled(Box)(() => ({
  borderRadius: "8px",
  width: "100%",
  minHeight: "100vh",
  backgroundColor: "#FAFBFF",
  position: "relative",
  overflow: "auto",
  fontSize: "16px",
  display: "flex",
  flexDirection: "column",
}));

const QuestionCard = styled(Box)<{ primaryColor?: string }>(
  ({ primaryColor }) => ({
    backgroundColor: alpha("#fff", 0.9),
    padding: "24px",
    borderRadius: "8px",
    marginBottom: "16px",
    borderLeft: `4px solid ${primaryColor || "#6366F1"} !important`,
    border: `1px solid ${primaryColor || "#6366F1"}`,
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    "&:hover": {
      boxShadow:
        "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
      transform: "translateY(-1px)",
    },
  })
);

const QuestionNumber = styled(Box)<{ primaryColor?: string }>(
  ({ primaryColor }) => ({
    width: "30px",
    height: "30px",
    backgroundColor: primaryColor || "#6366F1",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontWeight: "600",
    fontSize: "14px",
    flexShrink: 0,
    fontFamily: "Inter, Arial, sans-serif",
  })
);

function FinalView() {
  const theme: any = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const { questionnaireId } = useParams<{ questionnaireId: string }>();

  const webInitData = decrypt(useSelector((state: any) => state.auth.authData));

  const navigationData = location.state as {
    questionnaireData?: any;
    responseId?: string;
  } | null;

  const data =
    navigationData ||
    (webInitData
      ? { questionnaireData: webInitData, responseId: webInitData.response_id }
      : null);

  const questionnaire = data?.questionnaireData?.questionnaire;
  const questions = data?.questionnaireData?.questions || [];
  const responseId = data?.responseId;
  const template = questionnaire?.template_id;

  const answersKey = responseId ? `questionnaire_answers_${responseId}` : null;
  const savedAnswers = answersKey ? localStorage.getItem(answersKey) : null;
  const initialAnswers = savedAnswers ? JSON.parse(savedAnswers) : {};

  const submitWebResponseMutation = useMutation({
    mutationFn: (values: { response_id: string; formData: any }) =>
      submitWebResponse(values.response_id, values.formData),
  });

  // Generate background style
  const generateBackgroundStyle = (background: any) => {
    if (!background) return {};
    if (background.gradient) {
      return {
        background: `linear-gradient(135deg, ${background.bgColor1} 0%, ${background.bgColor2} 100%)`,
      };
    }
    return { backgroundColor: background.bgColor1 };
  };

  // Generate text style
  const generateTextStyle = (wording: any) => {
    if (!wording) return {};
    return {
      fontFamily: wording.font || "Inter, Arial, sans-serif",
      fontSize: `${wording.size || 16}px`,
      color: wording.color || "#333333",
      fontWeight: wording.style?.[1] ? "bold" : "normal",
      fontStyle: wording.style?.[0] ? "italic" : "normal",
      textDecoration: wording.style?.[2] ? "underline" : "none",
    };
  };

  const primaryColor = template?.primary_color || "#6366F1";

  // header style normalization - API may send "type 2" (with space) or "type2"
  const rawHeaderStyle = template?.header?.design?.style || templateStyle.Type1;
  const Hstyle = String(rawHeaderStyle)
    .toLowerCase()
    .replace(/type(\d)/, "type $1");
  const isCentered =
    Hstyle === templateStyle.Type3 || Hstyle === templateStyle.Type4;

  // --- header layout metrics (to match QuizTemplatePreview behavior) ---
  const logoHeight = template?.header?.design?.logo?.height ?? 80;
  const titleSize = template?.header?.design?.title?.size ?? 26;
  const subtitleSize = template?.header?.design?.subtitle?.size ?? 15;
  const textHeightApprox = Math.round(titleSize * 1.3 + subtitleSize * 1.4 + 8);
  const heightMultiplier = isCentered ? 1.5 : 1;
  const additionalHeight = isCentered
    ? Hstyle === templateStyle.Type4
      ? 10
      : 40
    : 0;
  const computedMin = Math.max(
    logoHeight,
    textHeightApprox,
    isCentered
      ? logoHeight +
          textHeightApprox +
          (Hstyle === templateStyle.Type4 ? 10 : 10)
      : 100
  );
  const responsiveHeaderMinHeight =
    Math.round(computedMin * 0.8 * heightMultiplier) + additionalHeight;

  // Header presets (layout options similar to QuizTemplatePreview / Final.tsx)
  const HeaderPresets: Record<string, any> = {
    "type 1": {
      alignItems: "center",
      justifyContent: "space-between",
    },
    "type 2": {
      alignItems: "center",
      justifyContent: "space-between",
      flexDirection: "row-reverse",
    },
    "type 3": {
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "column",
    },
    "type 4": {
      alignItems: "center",
      justifyContent: "flex-start",
      flexDirection: "row",
      gap: 4,
    },
  };

  // Initialize form values
  const initialValues = questions.reduce((acc: any, question: any) => {
    const saved = initialAnswers[question.question_identifier];
    acc[question.question_identifier] =
      saved !== undefined
        ? saved
        : question.question_type === "CHECKBOX"
        ? []
        : "";
    return acc;
  }, {});

  const renderQuestionInput = (
    question: any,
    values: any,
    setFieldValue: any
  ) => {
    const questionStyle = generateTextStyle(
      template?.questionnaire?.design?.question
    );
    const answerStyle = generateTextStyle(
      template?.questionnaire?.design?.answers
    );

    switch (question.question_type) {
      case "CONSENT":
      case "RADIO":
        return (
          <RadioGroup
            value={values[question.question_identifier] || ""}
            onChange={(e) =>
              setFieldValue(question.question_identifier, e.target.value)
            }
          >
            {question.options?.map((option: any, idx: number) => (
              <FormControlLabel
                key={idx}
                value={option.value}
                control={
                  <Radio
                    sx={{
                      color: primaryColor,
                      "&.Mui-checked": { color: primaryColor },
                    }}
                  />
                }
                label={option.option_text}
                sx={{
                  "& .MuiFormControlLabel-label": answerStyle,
                  mb: 1,
                }}
              />
            ))}
          </RadioGroup>
        );

      case "CHECKBOX":
        return (
          <FormGroup>
            {question.options?.map((option: any, idx: number) => (
              <FormControlLabel
                key={idx}
                control={
                  <Checkbox
                    checked={(
                      values[question.question_identifier] || []
                    ).includes(option.value)}
                    onChange={(e) => {
                      const currentValues =
                        values[question.question_identifier] || [];
                      if (e.target.checked) {
                        setFieldValue(question.question_identifier, [
                          ...currentValues,
                          option.value,
                        ]);
                      } else {
                        setFieldValue(
                          question.question_identifier,
                          currentValues.filter(
                            (v: string) => v !== option.value
                          )
                        );
                      }
                    }}
                    sx={{
                      color: primaryColor,
                      "&.Mui-checked": { color: primaryColor },
                    }}
                  />
                }
                label={option.option_text}
                sx={{
                  "& .MuiFormControlLabel-label": answerStyle,
                  mb: 1,
                }}
              />
            ))}
          </FormGroup>
        );

      case "DROPDOWN":
        return (
          <FormControl fullWidth>
            <Select
              value={values[question.question_identifier] || ""}
              onChange={(e) =>
                setFieldValue(question.question_identifier, e.target.value)
              }
              displayEmpty
              sx={{
                ...answerStyle,
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: primaryColor,
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: primaryColor,
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: primaryColor,
                },
                "& .MuiSelect-select": {
                  color: primaryColor,
                },
              }}
            >
              <MenuItem value="">
                <em>Select an option</em>
              </MenuItem>
              {question.options?.map((option: any, idx: number) => (
                <MenuItem key={idx} value={option.value}>
                  {option.option_text}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        );

      case "TEXT_FIELD":
        return (
          <TextField
            fullWidth
            multiline
            rows={4}
            value={values[question.question_identifier] || ""}
            onChange={(e) =>
              setFieldValue(question.question_identifier, e.target.value)
            }
            placeholder="Enter your response..."
            sx={{
              ...answerStyle,
              "& .MuiOutlinedInput-root": {
                "& fieldset": {
                  borderColor: primaryColor,
                },
                "&:hover fieldset": {
                  borderColor: primaryColor,
                },
                "&.Mui-focused fieldset": {
                  borderColor: primaryColor,
                },
              },
              "& .MuiInputBase-input": {
                color: primaryColor,
              },
            }}
            inputProps={{
              minLength: question.validation_rules?.min_length,
              maxLength: question.validation_rules?.max_length,
            }}
          />
        );

      case "NUMBER":
        return (
          <TextField
            fullWidth
            type="number"
            value={values[question.question_identifier] || ""}
            onChange={(e) =>
              setFieldValue(question.question_identifier, e.target.value)
            }
            placeholder="Enter a number..."
            sx={{
              ...answerStyle,
              "& .MuiOutlinedInput-root": {
                "& fieldset": {
                  borderColor: primaryColor,
                },
                "&:hover fieldset": {
                  borderColor: primaryColor,
                },
                "&.Mui-focused fieldset": {
                  borderColor: primaryColor,
                },
              },
              "& .MuiInputBase-input": {
                color: primaryColor,
              },
            }}
            inputProps={{
              min: question.validation_rules?.min_value,
              max: question.validation_rules?.max_value,
            }}
          />
        );

      case "DATE_PICKER":
        return (
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              value={
                values[question.question_identifier]
                  ? dayjs(values[question.question_identifier])
                  : null
              }
              onChange={(newValue) =>
                setFieldValue(
                  question.question_identifier,
                  newValue?.format("YYYY-MM-DD")
                )
              }
              slotProps={{
                textField: {
                  fullWidth: true,
                  sx: {
                    ...answerStyle,
                    "& .MuiOutlinedInput-root": {
                      "& fieldset": {
                        borderColor: primaryColor,
                      },
                      "&:hover fieldset": {
                        borderColor: primaryColor,
                      },
                      "&.Mui-focused fieldset": {
                        borderColor: primaryColor,
                      },
                    },
                    "& .MuiInputBase-input": {
                      color: primaryColor,
                    },
                  },
                },
              }}
            />
          </LocalizationProvider>
        );

      default:
        return (
          <TextField
            fullWidth
            value={values[question.question_identifier] || ""}
            onChange={(e) =>
              setFieldValue(question.question_identifier, e.target.value)
            }
            sx={{
              ...answerStyle,
              "& .MuiOutlinedInput-root": {
                "& fieldset": {
                  borderColor: primaryColor,
                },
                "&:hover fieldset": {
                  borderColor: primaryColor,
                },
                "&.Mui-focused fieldset": {
                  borderColor: primaryColor,
                },
              },
              "& .MuiInputBase-input": {
                color: primaryColor,
              },
            }}
          />
        );
    }
  };

  if (!questionnaire || !questions.length) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography variant="h5" color="error">
          Questionnaire not found or no questions available.
        </Typography>
      </Box>
    );
  }

  return (
    <PreviewContainer>
      {/* Wrapper for consistent width */}
      <Box
        sx={{
          maxWidth: "800px",
          margin: "0 auto",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          my: 3,
        }}
      >
        {/* Header Section */}
        {template?.header?.enable && (
          <Box
            sx={{
              ...generateBackgroundStyle(template.header.design.background),
              p: Hstyle === templateStyle.Type4 ? "10px 20px" : "24px 24px",
              borderRadius: "8px 8px 0 0",
              borderBottom: "1px solid #E5E7EB",
              minHeight:
                Hstyle === templateStyle.Type4
                  ? Math.round(responsiveHeaderMinHeight * 0.6)
                  : responsiveHeaderMinHeight,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
            }}
          >
            <Grid
              container
              spacing={isCentered ? 0 : 2}
              sx={{
                alignItems: "center",
                // apply presets from header style
                ...(HeaderPresets[Hstyle] || {}),
              }}
            >
              {/* Logo */}
              {template.header.design.logo?.enable !== false && (
                <Grid
                  item
                  xs={12}
                  sm={
                    isCentered && Hstyle !== templateStyle.Type4 ? 12 : "auto"
                  }
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mb: isCentered && Hstyle !== templateStyle.Type4 ? 2 : 0,
                    mt: 0,
                  }}
                >
                  <Box
                    component="img"
                    src={
                      template.header.design.logo?.src?.trim()
                        ? template.header.design.logo.src
                        : site_landing_light
                    }
                    alt="Logo"
                    onError={(e: any) => {
                      e.target.src = site_landing_light;
                    }}
                    sx={{
                      width: template.header.design.logo?.width || 200,
                      height: template.header.design.logo?.height || 80,
                      objectFit: "contain",
                    }}
                  />
                </Grid>
              )}

              {/* Title and Subtitle */}
              <Grid
                item
                xs={12}
                sm={isCentered ? 12 : true}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flex:
                    isCentered && Hstyle !== templateStyle.Type4 ? "none" : 1,
                }}
              >
                <Box
                  sx={{
                    textAlign:
                      Hstyle === templateStyle.Type4
                        ? "start"
                        : isCentered
                        ? "center"
                        : Hstyle === templateStyle.Type1
                        ? "end"
                        : Hstyle === templateStyle.Type2
                        ? "start"
                        : "center",
                    width: "100%",
                    maxWidth: isCentered ? "100%" : "none",
                    pt: 0,
                  }}
                >
                  <Typography
                    sx={{
                      ...generateTextStyle(template.header.design.title),
                      fontSize: template.header.design.title?.size || 26,
                      mb: Hstyle === templateStyle.Type4 ? 0.4 : 0.5,
                      lineHeight: 1.3,
                      fontWeight: template.header.design.title?.style?.[1]
                        ? "bold"
                        : 700,
                    }}
                  >
                    {questionnaire.survey_title}
                  </Typography>
                  <Typography
                    sx={{
                      ...generateTextStyle(template.header.design.subtitle),
                      fontSize: template.header.design.subtitle?.size || 15,
                      lineHeight: 1.4,
                      fontWeight: template.header.design.subtitle?.style?.[1]
                        ? "bold"
                        : 400,
                    }}
                  >
                    {questionnaire.description}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>
        )}

        {/* Body Section with Questions */}
        <Box
          sx={{
            ...generateBackgroundStyle(template?.body?.design?.background),
            p: 3,
          }}
        >
          <Formik
            initialValues={initialValues}
            onSubmit={(values, { setErrors }) => {
              const answers = Object.entries(values).map(([key, answer]) => ({
                question_identifier: key,
                answer:
                  typeof answer === "object" && Array.isArray(answer)
                    ? answer.join(",")
                    : answer?.toString() || "",
              }));

              const formData = {
                answers: answers,
              };

              const data = {
                response_id: responseId || "",
                formData,
              };

              submitWebResponseMutation.mutate(data, {
                onSuccess: (res) => {
                  if (res.status === 200) {
                    console.log("Response submitted successfully:", res.data);
                    // You can show a success message or redirect here
                  }
                },
                onError: (error: any) => {
                  if (error.response?.data?.validation_errors) {
                    const fieldErrors: any = {};
                    error.response.data.validation_errors.forEach(
                      (err: any) => {
                        const fieldKey = err.question_identifer.replace(
                          "_identifer",
                          "_identifier"
                        );
                        fieldErrors[fieldKey] = err.error;
                      }
                    );
                    setErrors(fieldErrors);
                  } else {
                    console.error("Failed to submit response:", error);
                  }
                },
              });
            }}
          >
            {({ values, setFieldValue, isSubmitting, errors }) => {
              if (answersKey) {
                localStorage.setItem(answersKey, JSON.stringify(values));
              }

              const isFormValid = questions.every(
                (q) =>
                  !q.is_required ||
                  (values[q.question_identifier] &&
                    (Array.isArray(values[q.question_identifier])
                      ? values[q.question_identifier].length > 0
                      : values[q.question_identifier].toString().trim() !== ""))
              );
              return (
                <Form>
                  {questions.map((question: any, index: number) => (
                    <QuestionCard
                      key={question._id}
                      primaryColor={primaryColor}
                    >
                      <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
                        <QuestionNumber primaryColor={primaryColor}>
                          {index + 1}
                        </QuestionNumber>
                        <Box sx={{ flex: 1 }}>
                          <Typography
                            sx={{
                              ...generateTextStyle(
                                template?.questionnaire?.design?.question
                              ),
                              mb: 2,
                            }}
                          >
                            {question.question_text}
                            {question.is_required && (
                              <span style={{ color: "red" }}> *</span>
                            )}
                          </Typography>
                          {renderQuestionInput(question, values, setFieldValue)}
                          {errors[question.question_identifier] && (
                            <Typography color="error" sx={{ mt: 1 }}>
                              {errors[question.question_identifier] as string}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    </QuestionCard>
                  ))}

                  {/* Submit Button */}
                  <Box sx={{ textAlign: "center", mt: 4 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      disabled={
                        // isSubmitting ||
                        submitWebResponseMutation.isPending || !isFormValid
                      }
                      sx={{
                        backgroundColor: primaryColor,
                        "&:hover": {
                          backgroundColor: primaryColor,
                          opacity: 0.9,
                        },
                        minWidth: "200px",
                        py: 1.5,
                      }}
                    >
                      Submit
                    </Button>
                  </Box>
                </Form>
              );
            }}
          </Formik>
        </Box>

        {/* Footer Section */}
        {template?.footer?.enable && (
          <Box
            sx={{
              ...generateBackgroundStyle(template.footer.design.background),
              p: "20px 24px",
              borderRadius: "0 0 8px 8px",
              borderTop: "1px solid #E5E7EB",
              minHeight: "60px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-around",
              flexShrink: 0,
              marginTop: "auto",
            }}
          >
            {template.footer.design.logo?.enable && (
              <Box
                component="img"
                src={
                  template.footer.design.logo?.src?.trim()
                    ? template.footer.design.logo.src
                    : site_landing_light
                }
                alt="Footer Logo"
                onError={(e: any) => {
                  e.target.src = site_landing_light;
                }}
                sx={{
                  width: template.footer.design.logo?.width || 80,
                  height: template.footer.design.logo?.height || 40,
                  objectFit: "contain",
                  display: "block",
                  marginLeft: "auto",
                  marginRight: "auto",
                  m: 0,
                }}
              />
            )}
            <Typography
              sx={{
                ...generateTextStyle(template.footer.design.company),
              }}
            >
              {template.footer.values?.companyText ||
                "© 2025 Company Name. All rights reserved."}
            </Typography>
          </Box>
        )}
      </Box>
    </PreviewContainer>
  );
}

export default FinalView;
