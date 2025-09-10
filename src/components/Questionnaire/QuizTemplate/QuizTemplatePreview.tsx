import React from "react";
import { Box, Typography, alpha, Grid, Avatar, useTheme } from "@mui/material";
import { styled } from "@mui/material/styles";
import { template, templateStyle } from "../../../assets/api/template";
import site_landing_light from "../../../assets/images/zmessanger_light_logo.png";
import site_landing_dark from "../../../assets/images/zmessenger_dark_logo.png";

const PreviewContainer = styled(Box)(() => ({
  borderRadius: "8px",
  //   padding: 6,
  minHeight: "600px",
  backgroundColor: "#FAFBFF",
  position: "relative",
  overflow: "hidden",
  //   border: "1px solid #8B5CF6",

  //   boxShadow:
  //     "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
}));

const QuestionCard = styled(Box)(({ theme }) => ({
  backgroundColor: alpha("#fff", 0.8),
  padding: "24px",
  borderRadius: "8px",
  marginBottom: "16px",
  borderLeft: `4px solid ${theme.palette.primary.main} !important`,
  border: `1px solid ${theme.palette.primary.main}`,
  //   boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)",
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  "&:hover": {
    boxShadow:
      "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
    transform: "translateY(-1px)",
    borderColor: "#C4B5FD",
  },
  "@media (max-width: 768px)": {
    padding: "20px",
    marginBottom: "12px",
  },
}));

const QuestionNumber = styled(Box)(({ theme }) => ({
  width: "30px",
  height: "30px",
  backgroundColor: theme.palette.primary.main,
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "white",
  fontWeight: "600",
  fontSize: "14px",
  flexShrink: 0,
  fontFamily: "Inter, Arial, sans-serif",
}));

interface QuizTemplatePreviewProps {
  templateData: template;
}

const QuizTemplatePreview: React.FC<QuizTemplatePreviewProps> = ({
  templateData,
}) => {
  const theme = useTheme();
  const generateBackgroundStyle = (background: any) => {
    if (!background) return { backgroundColor: "#ffffff" };

    if (background.gradient) {
      return {
        background: `linear-gradient(135deg, ${
          background.bgColor1 || "#ffffff"
        }, ${background.bgColor2 || "#f0f0f0"})`,
      };
    }
    return {
      backgroundColor: background.bgColor1 || "#ffffff",
    };
  };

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

  // Compute a responsive header minHeight based on logo/text sizes
  const headerStyle = templateData.header?.design?.style || templateStyle.Type1;
  const isCentered =
    headerStyle === templateStyle.Type3 || headerStyle === templateStyle.Type4;

  // Calculate height needs - centered layouts need more vertical space
  const logoHeight = templateData.header?.design?.logo?.height ?? 80;
  const titleSize = templateData.header?.design?.title?.size ?? 26;
  const subtitleSize = templateData.header?.design?.subtitle?.size ?? 15;
  const textHeightApprox = Math.round(titleSize * 1.3 + subtitleSize * 1.4 + 8);

  // For centered layouts (type3/4), we need more height to account for stacking
  const heightMultiplier = isCentered ? 1.5 : 1;
  const additionalHeight = isCentered
    ? headerStyle === templateStyle.Type4
      ? 10
      : 40
    : 0;

  // Base minimum height, with special consideration for centered layouts
  const computedMin = Math.max(
    logoHeight,
    textHeightApprox,
    isCentered
      ? logoHeight +
          textHeightApprox +
          (headerStyle === templateStyle.Type4 ? 10 : 10)
      : 100
  );

  const responsiveHeaderMinHeight = {
    xs: Math.round(computedMin * 0.2 * heightMultiplier) + additionalHeight,
    sm: Math.round(computedMin * 0.3 * heightMultiplier) + additionalHeight,
    md: Math.round(computedMin * 0.3 * heightMultiplier) + additionalHeight,
  } as const;

  return (
    <PreviewContainer>
      {/* Header Section */}
      {templateData.header?.enable && (
        <Box
          sx={{
            ...generateBackgroundStyle(templateData.header.design.background),
            p: "24px 24px",
            borderRadius: "8px 8px 0 0",
            borderBottom: "1px solid #E5E7EB",
            minHeight: responsiveHeaderMinHeight,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <Grid
            container
            spacing={isCentered ? 0 : 2}
            sx={{
              flexDirection: {
                xs:
                  headerStyle === templateStyle.Type4
                    ? "column-reverse"
                    : "column",
                sm: isCentered
                  ? headerStyle === templateStyle.Type4
                    ? "column-reverse"
                    : "column"
                  : headerStyle === templateStyle.Type2
                  ? "row-reverse"
                  : "row",
              },
              alignItems: "center",
              justifyContent: isCentered ? "center" : "space-between",
            }}
          >
            {/* Avatar / Image */}
            <Grid
              item
              xs={12}
              sm={isCentered ? 12 : "auto"}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mb: isCentered ? 2 : 0,
                mt: isCentered && headerStyle === templateStyle.Type4 ? 2 : 0,
              }}
            >
              {templateData.header.design.logo?.enable !== false && (
                <Avatar
                  variant="rounded"
                  sx={{
                    width: {
                      xs: Math.round(
                        0.7 *
                          0.7 *
                          (templateData.header.design.logo?.width || 200)
                      ),
                      sm: Math.round(
                        0.7 * (templateData.header.design.logo?.width || 200)
                      ),
                      md: templateData.header.design.logo?.width || 200,
                    },
                    height: {
                      xs: Math.round(
                        0.7 *
                          0.7 *
                          (templateData.header.design.logo?.height || 80)
                      ),
                      sm: Math.round(
                        0.7 * (templateData.header.design.logo?.height || 80)
                      ),
                      md: templateData.header.design.logo?.height || 80,
                    },
                    // bgcolor: templateData.header.design.background?.bgColor1
                    //   ? `${templateData.header.design.background.bgColor1}2e`
                    //   : "#C4B5FD2e",
                    borderRadius: 1,
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                  }}
                >
                  {templateData.header.design.logo?.src ? (
                    <img
                      src={templateData.header.design.logo.src}
                      alt="Logo"
                      style={{
                        width: "90%",
                        height: "90%",
                        objectFit: "contain",
                        display: "block",
                      }}
                    />
                  ) : (
                    <Box
                      sx={{
                        width: 40,
                        height: 30,
                        backgroundColor: "white",
                        borderRadius: "6px",
                        position: "relative",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        "&::before": {
                          content: '""',
                          position: "absolute",
                          top: "50%",
                          left: "50%",
                          transform: "translate(-50%, -50%)",
                          width: 16,
                          height: 16,
                          backgroundColor: theme.palette.primary.main,
                          borderRadius: "50%",
                        },
                        "&::after": {
                          content: '""',
                          position: "absolute",
                          bottom: 4,
                          left: "50%",
                          transform: "translateX(-50%)",
                          width: 0,
                          height: 0,
                          borderLeft: "8px solid transparent",
                          borderRight: "8px solid transparent",
                          borderBottom: `8px solid ${theme.palette.primary.main}`,
                        },
                      }}
                    />
                  )}
                </Avatar>
              )}
            </Grid>

            {/* Text content */}
            <Grid
              item
              xs={12}
              sm={isCentered ? 12 : true}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flex: isCentered ? "none" : 1,
              }}
            >
              <Box
                sx={{
                  textAlign: isCentered
                    ? "center"
                    : headerStyle === templateStyle.Type1
                    ? "end"
                    : headerStyle === templateStyle.Type2
                    ? "start"
                    : "center",
                  width: "100%",
                  maxWidth: isCentered ? "100%" : "none",
                  pt: 0,
                }}
              >
                <Typography
                  sx={{
                    ...generateTextStyle(templateData.header.design.title),
                    fontSize: {
                      xs: Math.round(
                        0.8 *
                          0.8 *
                          (templateData.header.design.title?.size || 26)
                      ),
                      sm: Math.round(
                        0.8 * (templateData.header.design.title?.size || 26)
                      ),
                      md: templateData.header.design.title?.size || 26,
                    },
                    mb: 0.5,
                    lineHeight: 1.3,
                    fontWeight: templateData.header.design.title?.style?.[1]
                      ? "bold"
                      : 700,
                  }}
                >
                  {templateData.header?.values?.title ||
                    "User Lifestyle & Preferences Survey"}
                </Typography>
                <Typography
                  sx={{
                    ...generateTextStyle(templateData.header.design.subtitle),
                    fontSize: {
                      xs: Math.round(
                        0.8 *
                          0.8 *
                          (templateData.header.design.subtitle?.size || 15)
                      ),
                      sm: Math.round(
                        0.8 * (templateData.header.design.subtitle?.size || 15)
                      ),
                      md: templateData.header.design.subtitle?.size || 15,
                    },
                    lineHeight: 1.4,
                    fontWeight: templateData.header.design.subtitle?.style?.[1]
                      ? "bold"
                      : 400,
                  }}
                >
                  {templateData.header?.values?.subtitle ||
                    "A personalized survey to know your desired technological world"}
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* Questionnaire Section */}
      <Box
        sx={{
          ...generateBackgroundStyle(
            templateData.questionnaire?.design.background || {
              gradient: false,
              bgColor1: "#ffffff",
            }
          ),
          p: "24px 20px",
          minHeight: "450px",
        }}
      >
        {/* Sample Questions Preview */}
        {templateData.body.values?.questions
          ?.slice(0, 2)
          .map((questionData, index) => (
            <QuestionCard key={questionData.id}>
              {/* Question Header with Number and Text */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 2,
                  mb: 2,
                }}
              >
                {/* Question Number Circle */}
                <QuestionNumber>{index + 1}</QuestionNumber>

                {/* Question Text Container */}
                <Box sx={{ flex: 1 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      ...generateTextStyle(
                        templateData.questionnaire?.design.question || {
                          font: "Inter, Arial, sans-serif",
                          style: [0, 1, 0],
                          color: "#1F2937",
                          size: 18,
                        }
                      ),
                      mb: 0.5,
                      fontWeight: 600,
                      lineHeight: 1.4,
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                    }}
                  >
                    {questionData.question}
                    {questionData.required && (
                      <span style={{ color: "#EF4444", fontSize: "18px" }}>
                        *
                      </span>
                    )}
                  </Typography>

                  {questionData.subtext && (
                    <Typography
                      variant="body2"
                      sx={{
                        ...generateTextStyle(
                          templateData.questionnaire?.design.subtext || {
                            font: "Inter, Arial, sans-serif",
                            style: [0, 0, 0],
                            color: "#6B7280",
                            size: 14,
                          }
                        ),
                        mb: 0,
                        lineHeight: 1.4,
                      }}
                    >
                      {questionData.subtext}
                    </Typography>
                  )}
                </Box>
              </Box>

              {/* Answer Options */}
              <Box sx={{ ml: 5 }}>
                {questionData.type === "select" ? (
                  <Box
                    sx={{
                      p: 1,
                      border: "2px solid #E5E7EB",
                      borderRadius: "8px",
                      backgroundColor: "#F9FAFB",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        backgroundColor: "#F3F4F6",
                        borderColor: "#D1D5DB",
                      },
                    }}
                  >
                    <Typography
                      variant="body1"
                      sx={{
                        ...generateTextStyle(
                          templateData.questionnaire?.design.answers || {
                            font: "Inter, Arial, sans-serif",
                            style: [0, 0, 0],
                            color: "#9CA3AF",
                            size: 15,
                          }
                        ),
                        fontWeight: 400,
                      }}
                    >
                      Select an option
                    </Typography>
                    <Box
                      sx={{
                        width: 0,
                        height: 0,
                        borderLeft: "5px solid transparent",
                        borderRight: "5px solid transparent",
                        borderTop: "6px solid #9CA3AF",
                      }}
                    />
                  </Box>
                ) : (
                  questionData.options
                    ?.slice(0, 3)
                    .map((option, optionIndex) => (
                      <Box
                        key={optionIndex}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          mb: 1.5,
                          p: 1.5,
                          borderRadius: "8px",
                          cursor: "pointer",
                          border: "1px solid transparent",
                          transition: "all 0.2s ease",
                          "&:hover": {
                            backgroundColor: "#F8FAFC",
                            borderColor: "#E5E7EB",
                          },
                          ...(optionIndex === 0 && {
                            backgroundColor: "#F8FAFC",
                            borderColor: theme.palette.primary.main,
                          }),
                        }}
                      >
                        <Box
                          sx={{
                            width: 18,
                            height: 18,
                            borderRadius:
                              questionData.type === "radio" ? "50%" : "3px",
                            border: "2px solid #D1D5DB",
                            mr: 2.5,
                            backgroundColor:
                              optionIndex === 0
                                ? theme.palette.primary.main
                                : "transparent",
                            borderColor:
                              optionIndex === 0
                                ? theme.palette.primary.main
                                : "#D1D5DB",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            transition: "all 0.2s ease",
                          }}
                        >
                          {optionIndex === 0 && (
                            <Box
                              sx={{
                                width: 8,
                                height: 8,
                                backgroundColor: "white",
                                borderRadius:
                                  questionData.type === "radio" ? "50%" : "2px",
                              }}
                            />
                          )}
                        </Box>
                        <Typography
                          variant="body1"
                          sx={{
                            ...generateTextStyle(
                              templateData.questionnaire?.design.answers || {
                                font: "Inter, Arial, sans-serif",
                                style: [0, 0, 0],
                                color: "#374151",
                                size: 15,
                              }
                            ),
                            fontWeight: 400,
                            lineHeight: 1.4,
                          }}
                        >
                          {option}
                        </Typography>
                      </Box>
                    ))
                )}
              </Box>
            </QuestionCard>
          ))}
      </Box>

      {/* Footer Section */}
      {templateData.footer?.enable && (
        <Box
          sx={{
            ...generateBackgroundStyle(templateData.footer.design.background),
            p: "20px 24px",
            textAlign: "center",
            borderRadius: "0 0 20px 20px",
            borderTop: "1px solid #E5E7EB",
            minHeight: "60px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-around",
          }}
        >
          {templateData.footer.design.logo?.enable !== false && (
            <Box
              component="img"
              src={
                templateData.footer.design.logo?.src ||
                (theme.palette.mode === "light"
                  ? site_landing_light
                  : site_landing_dark)
              }
              alt="Footer Logo"
              sx={{
                width: templateData.footer.design.logo?.width || 80,
                height: templateData.footer.design.logo?.height || 40,
                // mb: 2,
                objectFit: "contain",
                display: "block",
                marginLeft: "auto",
                marginRight: "auto",
                m: 0,
              }}
            />
          )}
          <Typography
            variant="body2"
            sx={{
              ...generateTextStyle(
                templateData.footer.design.company || {
                  font: "Inter, Arial, sans-serif",
                  style: [0, 0, 0],
                  color: "#6B7280",
                  size: 14,
                }
              ),
              fontWeight: 400,
            }}
          >
            {templateData.footer?.values?.companyText ||
              "© 2023 Company Name. All rights reserved."}
          </Typography>
        </Box>
      )}
    </PreviewContainer>
  );
};

export default QuizTemplatePreview;
