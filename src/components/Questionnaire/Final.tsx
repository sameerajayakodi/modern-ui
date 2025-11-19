/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  alpha,
  Avatar,
  Box,
  Button,
  Grid,
  GridProps,
  LinearProgress,
  Typography,
  useTheme,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { template, templateStyle } from "../../assets/api/template";
import MainCard from "../../utils/ui-components/MainCard";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "react-router-dom";
import { getTemplateById, submitWebResponse } from "../../assets/api";
import TextFieldWrapper from "../../utils/ui-components/FormsUI/TextField";
import RadioGroupWrapper from "../../utils/ui-components/FormsUI/RadioGroup";
import { Form, Formik } from "formik";
import { string } from "prop-types";
import SelectWrapper from "../../utils/ui-components/FormsUI/Select";
import ListCheckboxGroup from "../../utils/ui-components/FormsUI/CheckBoxGroup/list-view";

import FacebookIcon from "@mui/icons-material/Facebook";
import TwitterIcon from "@mui/icons-material/Twitter";
import InstagramIcon from "@mui/icons-material/Instagram";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import YouTubeIcon from "@mui/icons-material/YouTube";
import PinterestIcon from "@mui/icons-material/Pinterest";
import TelegramIcon from "@mui/icons-material/Telegram";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import SmsIcon from "@mui/icons-material/Sms";
import EmailIcon from "@mui/icons-material/Email";
import CallIcon from "@mui/icons-material/Call";
import DatePickerWrapper from "../../utils/ui-components/FormsUI/DatePicker";

const questionnaireSample = {
  status: "success",
  comment: "Questionnaire retrieved successfully",
  data: {
    settings: {
      allow_partial_completion: true,
      session_timeout: 60,
      max_retry_attempts: 3,
      require_phone_verification: true,
      expiry_date: "2025-12-31T23:59:59.000Z",
    },
    analytics: {
      total_responses: 0,
      completed_responses: 0,
      partial_responses: 0,
      opt_out_count: 0,
    },
    _id: "68cbf0815645bfa87bba5dee",
    creator_id: "689c2c777caa150cbcddead9",
    questionnaire_name: "Updated Customer Satisfaction Survey 2025",
    survey_title: {
      en: "Updated Customer Satisfaction Survey",
      si: "යාවත්කාලීන පාරිභෝගික සතුටු සමීක්ෂණය",
      ta: "புதுப்பிக்கப்பட்ட வாடிக்கையாளர் திருப்தி ஆய்வு",
    },
    description: {
      en: "Help us improve our services",
      si: "අපගේ සේවාවන් වැඩිදියුණු කිරීමට උදව් කරන්න",
      ta: "எங்கள் சேவைகளை மேம்படுத்த உதவுங்கள்",
    },
    template_id: {
      body: {
        design: {
          background: {
            gradient: false,
            bgColor1: "#e596b3ff",
            bgColor2: "#f0f0f0",
            _id: "68ccd8777acc8cdca02ec7ca",
          },
          image: {
            src: "test.jpg",
            width: 200,
            height: 150,
            enable: false,
            _id: "68ccd8777acc8cdca02ec7c9",
          },
        },
      },
      header: {
        design: {
          style: "type 2",
          background: {
            gradient: false,
            bgColor1: "#e596b3ff",
            bgColor2: "#f5f5f5",
            _id: "68ccd8777acc8cdca02ec7ce",
          },
          logo: {
            src: "blob:http://localhost:5174/ff4b9d49-72f0-454c-a69b-0bfb007ba426",
            width: 80,
            height: 80,
            enable: true,
            _id: "68ccd8777acc8cdca02ec7cd",
          },
          title: {
            font: "Arial",
            style: [0, 1, 0],
            color: "#333333",
            size: 24,
            _id: "68ccd8777acc8cdca02ec7cc",
          },
          subtitle: {
            font: "Arial",
            style: [0, 0, 0],
            color: "#666666",
            size: 14,
            _id: "68ccd8777acc8cdca02ec7cb",
          },
        },
        enable: true,
      },
      questionnaire: {
        design: {
          background: {
            gradient: false,
            bgColor1: "#ffffff",
            bgColor2: "#f9f9f9",
            _id: "68ccd8777acc8cdca02ec7d2",
          },
          question: {
            font: "Arial",
            style: [0, 1, 0],
            color: "#333333",
            size: 18,
            _id: "68ccd8777acc8cdca02ec7d1",
          },
          subtext: {
            font: "Arial",
            style: [0, 0, 0],
            color: "#666666",
            size: 14,
            _id: "68ccd8777acc8cdca02ec7d0",
          },
          answers: {
            font: "Arial",
            style: [0, 0, 0],
            color: "#333333",
            size: 16,
            _id: "68ccd8777acc8cdca02ec7cf",
          },
        },
      },
      footer: {
        design: {
          background: {
            gradient: false,
            bgColor1: "#f5f5f5",
            bgColor2: "#e0e0e0",
            _id: "68ccd8777acc8cdca02ec7d5",
          },
          logo: {
            src: "",
            width: 80,
            height: 40,
            enable: true,
            _id: "68ccd8777acc8cdca02ec7d4",
          },
          company: {
            font: "Arial",
            style: [0, 0, 0],
            color: "#333333",
            size: 14,
            _id: "68ccd8777acc8cdca02ec7d3",
          },
        },
        values: {
          companyText: "© 2023 Company Name. All rights reserved.",
          twitter: "twitter.com",
          facebook: "facebook.com",
          instagram: "instagram.com",
          linkedin: "",
        },
        enable: true,
      },
      _id: "68c29669868c9c2693fb91a2",
      name: "template_1",
      __v: 0,
    },
    distribution_mediums: ["WHATSAPP", "SMS", "WEB"],
    trigger_code: "1203",
    status: "DRAFT",
    createdAt: "2025-09-18T11:44:01.539Z",
    updatedAt: "2025-09-18T20:18:14.697Z",
    __v: 0,
    supported_languages: ["en", "si", "ta"],
    questions: [
      {
        validation_rules: {
          min_length: 1,
          max_length: 100,
        },
        _id: "68cc690657ef040896f15b85",
        questionnaire_id: "68cbf0815645bfa87bba5dee",
        question_text: {
          en: "Updated question text in English",
          si: "සිංහලෙන් යාවත්කාලීන ප්‍රශ්නය",
          ta: "தமிழில் புதுப்பிக்கப்பட்ட கேள்வி",
        },
        question_subtext: {
          en: "This is an updated subtext to provide more context.",
          si: "මෙය වැඩි විස්තර ලබා දීමට යාවත්කාලීන උපපෙළකි.",
          ta: "மேலும் சூழலை வழங்க இது ஒரு புதுப்பிக்கப்பட்ட துணை உரை ஆகும்.",
        },
        question_type: "RADIO",
        options: [
          {
            option_text: {
              en: "Yes",
              si: "ඔව්",
              ta: "ஆம்",
            },
            value: "yes",
            order_index: 1,
            terminate_session: false,
            _id: "68ccddee4b227f4e18e2ca1f",
          },
          {
            option_text: {
              en: "No",
              si: "නැත",
              ta: "இல்லை",
            },
            value: "no",
            order_index: 2,
            terminate_session: true,
            _id: "68ccddee4b227f4e18e2ca20",
          },
        ],
        question_identifier: "service_rating",
        is_required: true,
        order_index: 2,
        createdAt: "2025-09-18T20:18:14.599Z",
        updatedAt: "2025-09-19T04:37:02.549Z",
        __v: 0,
      },
      {
        validation_rules: {
          min_length: 1,
          max_length: 500,
        },
        _id: "68cc690657ef040896f15b85",
        questionnaire_id: "68cbf0815645bfa87bba5dee",
        question_text: {
          en: "Please provide additional comments or suggestions.",
          si: "ඔබට අනුමත විධාන හුම්පත් විද්‍යාලවන්න.",
          ta: "தயவுசெய்து கூடுதல் கருத்துக்கள் அல்லது பரிந்துரைகளை வழங்கவும்.",
        },
        question_subtext: {
          en: "This is an updated subtext to provide more context.",
          si: "මෙය වැඩි විස්තර ලබා දීමට යාවත්කාලීන උපපෙළකි.",
          ta: "மேலும் சூழலை வழங்க இது ஒரு புதுப்பிக்கப்பட்ட துணை உரை ஆகும்.",
        },
        question_type: "TEXT_FIELD",
        options: [],
        question_identifier: "additional_comments",
        is_required: false,
        order_index: 3,
        createdAt: "2025-09-18T20:18:14.599Z",
        updatedAt: "2025-09-19T04:37:02.549Z",
        __v: 0,
      },
      {
        validation_rules: {
          min_length: 1,
          max_length: 500,
        },
        _id: "68cc690657ef040896f15b85",
        questionnaire_id: "68cbf0815645bfa87bba5dee",
        question_text: {
          en: "Please provide additional numbers",
          si: "ඔබට අනුමත විධාන හුම්පත් විද්‍යාලවන්න.",
          ta: "தயவுசெய்து கூடுதல் கருத்துக்கள் அல்லது பரிந்துரைகளை வழங்கவும்.",
        },
        question_subtext: {
          en: "This is an updated subtext to provide more context.",
          si: "මෙය වැඩි විස්තර ලබා දීමට යාවත්කාලීන උපපෙළකි.",
          ta: "மேலும் சூழலை வழங்க இது ஒரு புதுப்பிக்கப்பட்ட துணை உரை ஆகும்.",
        },
        question_type: "NUMBER",
        options: [],
        question_identifier: "additional_numbers",
        is_required: false,
        order_index: 4,
        createdAt: "2025-09-18T20:18:14.599Z",
        updatedAt: "2025-09-19T04:37:02.549Z",
        __v: 0,
      },
      {
        question_type: "DROPDOWN",
        _id: "68cc6a3e57ef040896f15b88",
        questionnaire_id: "68cbf0815645bfa87bba5dee",
        question_text: {
          en: "Select your preferred contact method:",
          si: "ඔබ කැමති සම්බන්ධතා ක්‍රමය තෝරන්න:",
          ta: "உங்கள் விருப்பமான தொடர்பு முறையைத் தேர்ந்தெடுக்கவும்:",
        },
        question_subtext: {
          en: "Choose one of the following options.",
          si: "පහත විකල්ප වලින් එකක් තෝරන්න.",
          ta: "பின்வரும் விருப்பங்களில் ஒன்றைத் தேர்ந்தெடுக்கவும்.",
        },
        options: [
          {
            option_text: {
              en: "Email",
              si: "ඊ-මේල්",
              ta: "மின்னஞ்சல்",
            },
            value: "email",
            order_index: 1,
            terminate_session: false,
            _id: "68cc6a3e57ef040896f15b89",
          },
          {
            option_text: {
              en: "Phone",
              si: "දුරකථනය",
              ta: "தொலைபேசி",
            },
            value: "phone",
            order_index: 2,
            terminate_session: false,
            _id: "68cc6a3e57ef040896f15b90",
          },
        ],
        question_identifier: "contact_method",
        is_required: true,
        order_index: 1,
        createdAt: "2025-09-18T20:18:14.599Z",
        updatedAt: "2025-09-19T04:37:02.549Z",
        __v: 0,
      },
      {
        question_type: "CHECKBOX",
        _id: "68cc6a3e57ef040896f15b88",
        questionnaire_id: "68cbf0815645bfa87bba5dee",
        question_text: {
          en: "Select your preferred contact method:",
          si: "ඔබ කැමති සම්බන්ධතා ක්‍රමය තෝරන්න:",
          ta: "உங்கள் விருப்பமான தொடர்பு முறையைத் தேர்ந்தெடுக்கவும்:",
        },
        question_subtext: {
          en: "Choose one of the following options.",
          si: "පහත විකල්ප වලින් එකක් තෝරන්න.",
          ta: "பின்வரும் விருப்பங்களில் ஒன்றைத் தேர்ந்தெடுக்கவும்.",
        },
        options: [
          {
            option_text: {
              en: "Email",
              si: "ඊ-මේල්",
              ta: "மின்னஞ்சல்",
            },
            value: "email",
            order_index: 1,
            terminate_session: false,
            _id: "68cc6a3e57ef040896f15b89",
          },
          {
            option_text: {
              en: "Phone",
              si: "දුරකථනය",
              ta: "தொலைபேசி",
            },
            value: "phone",
            order_index: 2,
            terminate_session: false,
            _id: "68cc6a3e57ef040896f15b90",
          },
        ],
        question_identifier: "contact_method_checkbox",
        is_required: true,
        order_index: 5,
        createdAt: "2025-09-18T20:18:14.599Z",
        updatedAt: "2025-09-19T04:37:02.549Z",
        __v: 0,
      },
    ],
    total_questions: 1,
  },
  suc_code: 200,
};

// let template1: template = {
//   body: {
//     design: {
//       background: {
//         gradient: false,
//         bgColor1: "#4e876a",
//       },
//     },
//   },
//   header: {
//     enable: true,
//     design: {
//       style: templateStyle.Type4,
//       background: {
//         gradient: false,
//         bgColor1: "#cb4d4d",
//       },
//       logo: {
//         src: "/logo192.png",
//         width: 200,
//         height: 130,
//       },
//       title: {
//         font: "",
//         style: [0, 1, 0],
//         color: "#000000",
//         size: 28,
//       },
//       subtitle: {
//         font: "Arial",
//         style: [0, 0, 0],
//         color: "#000000",
//         size: 16,
//       },
//     },
//   },
// };

const values = {
  header: {
    title: "User Consent for Advertisements",
    subtitle: "Your privacy matters to us",
  },
};

function FinalView() {
  const theme: any = useTheme();
  const location = useLocation();

  const { questionnaireId } = useParams<{ questionnaireId: string }>(); // Get from URL path
  console.log(questionnaireId);

  // Check if questionnaire data was passed via navigation state
  const navigationData = location.state as {
    questionnaireData?: any;
    responseId?: string;
  } | null;

  // Use navigation data if available, otherwise fall back to sample data
  const questionnaire =
    navigationData?.questionnaireData || questionnaireSample.data;
  const isLoading = false;
  const isError = false;
  const template = questionnaire?.template_id;
  const supported_languages = questionnaire?.supported_languages || [];

  // const { data: template, isFetching } = templateData;
  // const { supported_languages } = questionnaireSample.data;

  // Primary color
  const primaryColor = (template as any)?.primary_color || "#e596b3ff";

  // Body styling
  const Bimage = null;
  const Bbg = template?.body?.design?.background || null;

  // Header styling
  const Hbg = template?.header?.design?.background || null;
  const Hstyle = template?.header?.design?.style || templateStyle.Type1;
  const Hlogo = template?.header?.design?.logo || null;
  const Htitle = template?.header?.design?.title || null;
  const Hsubtitle = template?.header?.design?.subtitle || null;

  // Questionnaire styling
  const Qbg = template?.questionnaire?.design?.background || null;
  const Qquestion = template?.questionnaire?.design?.question || null;
  const Qsubtext = template?.questionnaire?.design?.subtext || null;
  const Qanswers = template?.questionnaire?.design?.answers || null;

  // Footer styling
  const Fbg = template?.footer?.design?.background || null;
  const Flogo = template?.footer?.design?.logo || null;
  const Fcompany = template?.footer?.design?.company || null;
  const Fvalues = questionnaireSample.data.template_id?.footer?.values || null;

  const submitWebResponseMutation = useMutation({
    mutationFn: (values: { response_id: string; formData: any }) =>
      submitWebResponse(values.response_id, values.formData),
  });

  const handleSubmit = (values: any) => {
    // Get session_id from query params, localStorage, or questionnaire data
    const session_id = questionnaire?._id; // Replace with actual session ID source

    // Transform values object into answers array
    const answers = Object.entries(values).map(
      ([question_identifier, answer]) => ({
        question_identifier,
        answer:
          typeof answer === "object" && Array.isArray(answer)
            ? answer.join(",")
            : answer?.toString(),
      })
    );

    const formData = {
      answers: answers,
    };

    const data = {
      response_id: navigationData?.responseId || "6916f27b5dbe3deb3a0b6a72",
      formData,
    };

    submitWebResponseMutation.mutate(data, {
      onSuccess: (res) => {
        if (res.status === 200) {
          console.log("Response submitted successfully:", res.data);
        }
      },
    });
  };

  return isLoading || isError || !questionnaire ? (
    <LinearProgress />
  ) : (
    <Grid
      container
      sx={{
        backgroundColor: Bbg?.gradient ? undefined : Bbg?.bgColor1,
        opacity: 1,
        height: "100%",
      }}
    >
      <Grid item xs={12}>
        <MainCard
          sx={{
            marginX: { xs: 2, sm: 6, md: 12, lg: 16 },
            marginY: 4,
          }}
        >
          {/* Header */}
          <Box
            sx={{
              borderRadius: 2,
              border: `1px solid ${Hbg?.bgColor1}`,
              p: { xs: 1, sm: 2 },
            }}
          >
            <Grid
              container
              spacing={2}
              {...HeaderPresets[Hstyle]}
              // alignItems="flex-start"
              // justifyContent="space-between"
              // flexDirection={"row-reverse"}
            >
              {/* Avatar / Image */}
              <Grid
                item
                xs={12}
                sm="auto"
                sx={{
                  display: "flex",
                  justifyContent: { xs: "center", sm: "flex-start" },
                }}
              >
                <Avatar
                  variant="rounded"
                  sx={{
                    width: {
                      xs: Math.round(0.7 * 0.7 * (Hlogo?.width || 100)),
                      sm: Math.round(0.7 * (Hlogo?.width || 100)),
                      md: Hlogo?.width || 100,
                    },
                    height: {
                      xs: Math.round(0.7 * 0.7 * (Hlogo?.height || 100)),
                      sm: Math.round(0.7 * (Hlogo?.height || 100)),
                      md: Hlogo?.height || 100,
                    },
                    bgcolor: `${Hbg?.bgColor1}2e`,
                    borderRadius: 2,
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <img
                    src={"/logo192.png"}
                    alt="Logo"
                    style={{
                      width: "60%",
                      height: "60%",
                      objectFit: "contain",
                      display: "block",
                    }}
                  />
                </Avatar>
              </Grid>

              {/* Text content */}
              <Grid
                item
                sx={{
                  display: "flex",
                  justifyContent: { xs: "center", sm: "flex-end" },
                }}
              >
                <Box
                  sx={{
                    textAlign: { xs: "center", sm: "left" },
                    paddingTop: { xs: 0, sm: 1, md: 2 },
                  }}
                >
                  <Typography
                    sx={{
                      fontFamily: Htitle?.font,
                      fontSize: {
                        xs: Math.round(0.8 * 0.8 * (Htitle?.size || 32)),
                        sm: Math.round(0.8 * (Htitle?.size || 32)),
                        md: Htitle?.size || 32,
                      },
                      fontStyle: Htitle?.style[0] ? "italic" : "normal",
                      fontWeight: Htitle?.style[1] ? "bold" : "regular",
                      textDecoration: Htitle?.style[2] ? "underline" : "none",
                    }}
                  >
                    {values.header.title}
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: Hsubtitle?.font,
                      fontSize: {
                        xs: Math.round(0.8 * 0.8 * (Hsubtitle?.size || 32)),
                        sm: Math.round(0.8 * (Hsubtitle?.size || 32)),
                        md: Hsubtitle?.size || 32,
                      },
                      fontStyle: Hsubtitle?.style[0] ? "italic" : "normal",
                      fontWeight: Hsubtitle?.style[1] ? "bold" : "regular",
                      textDecoration: Hsubtitle?.style[2]
                        ? "underline"
                        : "none",
                    }}
                  >
                    {values.header.subtitle}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>
          {/* Questionnaire */}
          <Grid container spacing={2} sx={{ mt: 2, mb: 4 }}>
            <Grid item xs={12} rowSpacing={2}>
              <Formik
                initialValues={{}}
                onSubmit={(values: any) => handleSubmit(values)}
              >
                <Form>
                  {questionnaire.questions
                    .sort((a, b) => a.order_index - b.order_index)
                    .map((q) => {
                      console.log(primaryColor);
                      return (
                        <QuestionCard key={q._id} primaryColor={primaryColor}>
                          <Grid
                            container
                            item
                            columnGap={{ xs: 2, md: 4 }}
                            wrap="nowrap"
                          >
                            <Grid item>
                              <QuestionNumber primaryColor={primaryColor}>
                                <p style={{ color: "#ffffff" }}>
                                  {q.order_index}
                                </p>
                              </QuestionNumber>
                            </Grid>
                            <Grid item>
                              {q.question_text && (
                                <Typography
                                  sx={{ ...generateTextStyle(Qquestion) }}
                                >
                                  {supported_languages
                                    .map((l) => q.question_text[l])
                                    .join(" / ")}
                                </Typography>
                              )}
                              {q.question_subtext && (
                                <Typography
                                  sx={{ ...generateTextStyle(Qsubtext) }}
                                >
                                  {supported_languages
                                    .map((l) => q.question_subtext[l])
                                    .join(" / ")}
                                </Typography>
                              )}
                            </Grid>
                          </Grid>
                          <Grid
                            container
                            item
                            columnGap={{ sx: 2, md: 4 }}
                            rowGap={1}
                            pl={{ xs: 5, md: 8 }}
                            mt={1}
                          >
                            {/* Render Input according to Question Type */}
                            {renderInputByType(
                              q,
                              supported_languages,
                              primaryColor
                            )}
                          </Grid>
                        </QuestionCard>
                      );
                    })}
                  <Button
                    color="primary"
                    variant="contained"
                    type="submit"
                    sx={{ ...theme.typography.button }}
                    size="medium"
                  >
                    Submit
                  </Button>
                </Form>
              </Formik>
            </Grid>
          </Grid>
        </MainCard>

        {/* Footer */}
        <Grid
          container
          item
          xs={12}
          sx={{
            borderTopLeftRadius: 10,
            borderTopRightRadius: 10,
            backgroundColor: Fbg?.bgColor1 || "#f5f5f5",
            border: `1px solid ${Fbg?.bgColor1 || "#000000ff"}`,
            py: { xs: 2, sm: 3 },
            px: { xs: 2, sm: 6, md: 10 },
            minHeight: { xs: "120px", sm: "100px" },
          }}
        >
          <Grid
            item
            container
            direction={"row"}
            justifyContent={"space-between"}
            spacing={2}
            sx={{ height: "100%" }}
          >
            {/* Company Logo - Left */}
            <Grid
              item
              // xs={12}
              // sm={2}
              // sx={{
              //   marginLeft: { xs: 0, sm: 4, md: 8 },
              // }}
            >
              {/* {Flogo?.enable && Flogo?.src && ( */}
              <Avatar
                variant="rounded"
                sx={{
                  width: { xs: 60, sm: 80, md: 300 },
                  height: { xs: 30, sm: 40, md: 200 },
                  bgcolor: "transparent",
                  borderRadius: 1,
                }}
              >
                <img
                  src={"/stafford_logo.png"}
                  alt="Company Logo"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                  }}
                />
              </Avatar>
              {/* )} */}
            </Grid>

            {/* Social Media Links - Right */}
            <Grid
              item
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "center",
              }}
            >
              <Grid
                container
                item
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "flex-start",
                  gap: 1,
                }}
              >
                <Grid item sx={{ display: "flex", gap: 2 }}>
                  <FacebookIcon />
                  <Typography>facebook.com</Typography>
                </Grid>
                <Grid item sx={{ display: "flex", gap: 2 }}>
                  <TwitterIcon />
                  <Typography>twitter.com</Typography>
                </Grid>
                <Grid item sx={{ display: "flex", gap: 2 }}>
                  <InstagramIcon />
                  <Typography>instagram.com</Typography>
                </Grid>
                <Grid item sx={{ display: "flex", gap: 2 }}>
                  <LinkedInIcon />
                  <Typography>linkedin.com</Typography>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
          {/* Copyright Text - Bottom Center */}
          <Grid item xs={12}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                mt: { xs: 1, sm: 2 },
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  textAlign: "center",
                  fontSize: { xs: "11px", sm: "14px" },
                  color: Fcompany?.color || "#333333",
                  fontFamily: Fcompany?.font || "Inter, Arial, sans-serif",
                  fontWeight: Fcompany?.style?.[1] ? "bold" : "normal",
                  fontStyle: Fcompany?.style?.[0] ? "italic" : "normal",
                  textDecoration: Fcompany?.style?.[2] ? "underline" : "none",
                }}
              >
                {template?.footer?.values?.companyText ||
                  "© 2023 Company Name. All rights reserved."}
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  );
}

export default FinalView;

const HeaderPresets: Record<string, Partial<GridProps>> = {
  "type 1": {
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  "type 2": {
    alignItems: "flex-start",
    justifyContent: "space-between",
    flexDirection: "row-reverse",
  },
  "type 3": {
    alignItems: "flex-start",
    justifyContent: "center",
    gap: 4,
  },
  "type 4": {
    alignItems: "flex-start",
    justifyContent: "center",
    flexDirection: "row-reverse",
    gap: 4,
  },
  type5: {
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
  },
  type6: {
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column-reverse",
  },
};

const QuestionCard = ({ children, primaryColor, ...props }: any) => (
  <Box
    sx={{
      width: "100%",
      backgroundColor: alpha("#fff", 0.8),
      padding: { xs: "12px", md: "24px" }, // responsive padding
      borderRadius: "8px",
      marginBottom: { xs: "8px", md: "16px" }, // responsive margin
      borderLeft: (theme) =>
        `4px solid ${primaryColor || "#C4B5FD"} !important`,
      border: (theme) => `1px solid ${primaryColor || "#C4B5FD"}`,
      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
      "&:hover": {
        boxShadow:
          "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
        transform: "translateY(-1px)",
        borderColor: primaryColor || "#C4B5FD",
      },
      fontSize: { xs: "14px", md: "16px" }, // responsive font size
    }}
    {...props}
  >
    {children}
  </Box>
);

const QuestionNumber = ({ children, primaryColor, ...props }: any) => (
  <Box
    sx={{
      width: { xs: "24px", md: "30px" }, // responsive width
      height: { xs: "24px", md: "30px" }, // responsive height
      backgroundColor: primaryColor || "primary.main",
      borderRadius: "50%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "white",
      fontWeight: "600",
      fontSize: { xs: "12px", md: "14px" }, // responsive font size
      flexShrink: 0,
      fontFamily: "Inter, Arial, sans-serif",
    }}
    {...props}
  >
    {children}
  </Box>
);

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

function renderInputByType(
  q: any,
  supported_languages: string[],
  primaryColor?: string
) {
  switch (q.question_type) {
    case "TEXT_FIELD":
      return (
        <Grid item xs={12}>
          <TextFieldWrapper
            name={q.question_identifier}
            sx={{
              "& .MuiOutlinedInput-root": {
                "&.Mui-focused fieldset": {
                  borderColor: `${primaryColor} !important`,
                  borderWidth: "2px !important",
                },
              },
            }}
          ></TextFieldWrapper>
        </Grid>
      );
    case "NUMBER":
      return (
        <Grid item xs={12}>
          <TextFieldWrapper
            name={q.question_identifier}
            type="number"
            sx={{
              "& .MuiOutlinedInput-root": {
                "&.Mui-focused fieldset": {
                  borderColor: `${primaryColor} !important`,
                  borderWidth: "2px !important",
                },
              },
            }}
          ></TextFieldWrapper>
        </Grid>
      );
    case "RADIO": {
      const radioOptions = q.options.map((opt) => {
        return {
          label: supported_languages.map((l) => opt.option_text[l]).join(" / "),
          value: opt.order_index,
        };
      });
      return (
        <RadioGroupWrapper
          name={q.question_identifier}
          label=""
          disabled={false}
          radioGroup={radioOptions}
          primaryColor={primaryColor}
        ></RadioGroupWrapper>
      );
    }
    case "DROPDOWN": {
      const dropdownOptions = q.options.map((opt) => {
        return {
          label: supported_languages.map((l) => opt.option_text[l]).join(" / "),
          value: opt.order_index,
        };
      });
      return (
        <Grid item minWidth={100}>
          <SelectWrapper
            name={q.question_identifier}
            options={dropdownOptions}
            customHandleChange={() => {}}
            sx={{
              "& .MuiOutlinedInput-root": {
                "&.Mui-focused fieldset": {
                  borderColor: `${primaryColor} !important`,
                  borderWidth: "2px !important",
                },
              },
            }}
          ></SelectWrapper>
        </Grid>
      );
    }
    case "CHECKBOX": {
      const checkboxOptions = q.options.map((opt) => {
        return {
          label: supported_languages.map((l) => opt.option_text[l]).join(" / "),
          value: opt.order_index,
        };
      });
      return (
        <Grid item xs={12}>
          <ListCheckboxGroup
            name={q.question_identifier}
            checkboxGroup={checkboxOptions}
            primaryColor={primaryColor}
          />
        </Grid>
      );
    }
    case "CONSENT": {
      const consentOptions = q.options.map((opt) => {
        return {
          label: supported_languages.map((l) => opt.option_text[l]).join(" / "),
          value: opt.value,
        };
      });
      return (
        <RadioGroupWrapper
          name={q.question_identifier}
          label=""
          disabled={false}
          radioGroup={consentOptions}
          primaryColor={primaryColor}
        ></RadioGroupWrapper>
      );
    }
    case "DATE_PICKER":
      return (
        <Grid item md={3}>
          <DatePickerWrapper
            label=""
            name={q.question_identifier}
            primaryColor={primaryColor}
          ></DatePickerWrapper>
        </Grid>
      );
  }
}
