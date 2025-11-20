import DesktopWindowsOutlinedIcon from "@mui/icons-material/DesktopWindowsOutlined";
import PhoneAndroidIcon from "@mui/icons-material/PhoneAndroid";
import {
  alpha,
  Box,
  Grid,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import React, { useState } from "react";
import { template, templateStyle } from "../../../assets/api/template";
import {
  default as site_landing_dark,
  default as site_landing_light,
} from "../../../assets/images/adgree.png";

const PreviewWrapper = styled(Box)(() => ({
  display: "flex",
  flexDirection: "column",
  width: "100%",
  // maxWidth: "900px",
  // margin: "0 auto",
}));

const ViewModeSelector = styled(Box)(() => ({
  display: "flex",
  justifyContent: "center",
  marginBottom: "10px",
}));

const DeviceFrame = styled(Box)<{ viewMode: string; footerEnabled: boolean }>(
  ({ viewMode, footerEnabled }) => ({
    margin: "0 auto",
    transition: "all 0.3s ease-in-out",
    position: "relative",
    ...(viewMode === "mobile" && {
      width: "375px",
      height: footerEnabled ? "auto" : "708px",
      maxHeight: footerEnabled ? "none" : "750px", // Increased height for mobile frame
      minHeight: footerEnabled ? "758px" : "auto",
      border: "8px solid #1a1a1a",
      borderRadius: "25px",
      padding: "20px 4px",
      backgroundColor: "#1a1a1a",
      boxShadow: "0 8px 30px rgba(0, 0, 0, 0.3)",
      overflow: footerEnabled ? "visible" : "hidden", // Frame doesn't scroll, content inside does
      "&::before": {
        content: '""',
        position: "absolute",
        top: "8px",
        left: "50%",
        transform: "translateX(-50%)",
        width: "60px",
        height: "4px",
        backgroundColor: "#666",
        borderRadius: "2px",
      },
      "&::after": {
        content: '""',
        position: "absolute",
        bottom: "6px",
        left: "50%",
        transform: "translateX(-50%)",
        width: "40px",
        height: "4px",
        backgroundColor: "#666",
        borderRadius: "2px",
      },
    }),
    ...(viewMode === "web" && {
      width: "100%",
      minHeight: footerEnabled ? "800px" : "auto",
      border: "1px solid #e0e0e0",
      borderRadius: "8px",
      boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
    }),
  })
);

const PreviewContainer = styled(Box)<{
  viewMode: string;
  footerEnabled: boolean;
}>(({ viewMode, footerEnabled }) => ({
  borderRadius: viewMode === "mobile" ? "20px" : "8px",
  width: "100%",
  height: viewMode === "mobile" ? (footerEnabled ? "auto" : "708px") : "auto", // Fixed height for mobile to enable scrolling
  minHeight:
    viewMode === "mobile"
      ? footerEnabled
        ? "758px"
        : "708px"
      : footerEnabled
      ? "800px"
      : "auto",
  maxHeight:
    viewMode === "mobile" ? (footerEnabled ? "none" : "708px") : "none", // Constrain mobile height
  backgroundColor: "#FAFBFF",
  position: "relative",
  overflowY: "auto", // Enable vertical scrolling
  overflowX: "hidden", // Prevent horizontal scrolling
  fontSize: viewMode === "mobile" ? "14px" : "16px",
  display: "flex",
  flexDirection: "column",
  // Custom scrollbar styling for better UX
  "&::-webkit-scrollbar": {
    width: viewMode === "mobile" ? "4px" : "8px",
  },
  "&::-webkit-scrollbar-track": {
    background: "rgba(0, 0, 0, 0.05)",
    borderRadius: "10px",
  },
  "&::-webkit-scrollbar-thumb": {
    background: "rgba(0, 0, 0, 0.2)",
    borderRadius: "10px",
    "&:hover": {
      background: "rgba(0, 0, 0, 0.3)",
    },
  },
}));

const QuestionCard = styled(Box)<{ viewMode: string; primaryColor?: string }>(
  ({ theme, viewMode, primaryColor }) => ({
    backgroundColor: alpha("#fff", 0.8),
    padding: viewMode === "mobile" ? "12px" : "24px",
    borderRadius: "8px",
    marginBottom: viewMode === "mobile" ? "8px" : "16px",
    borderLeft: `4px solid ${
      primaryColor || theme.palette.primary.main
    } !important`,
    border: `1px solid ${primaryColor || theme.palette.primary.main}`,
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    "&:hover": {
      boxShadow:
        "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
      transform: "translateY(-1px)",
      borderColor: "#C4B5FD",
    },
    fontSize: viewMode === "mobile" ? "14px" : "16px",
  })
);

const QuestionNumber = styled(Box)<{ viewMode: string; primaryColor?: string }>(
  ({ theme, viewMode, primaryColor }) => ({
    width: viewMode === "mobile" ? "24px" : "30px",
    height: viewMode === "mobile" ? "24px" : "30px",
    backgroundColor: primaryColor || theme.palette.primary.main,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontWeight: "600",
    fontSize: viewMode === "mobile" ? "12px" : "14px",
    flexShrink: 0,
    fontFamily: "Inter, Arial, sans-serif",
  })
);

interface QuizTemplatePreviewProps {
  templateData: template;
}

type ViewMode = "mobile" | "web";

const QuizTemplatePreview: React.FC<QuizTemplatePreviewProps> = ({
  templateData,
}) => {
  const theme = useTheme();
  const [viewMode, setViewMode] = useState<ViewMode>("web");
  const footerEnabled = !!templateData.footer?.enable;

  // Debug log to check primary_color
  console.log(
    "QuizTemplatePreview - primary_color:",
    templateData.primary_color
  );

  const handleViewModeChange = (
    event: React.MouseEvent<HTMLElement>,
    newViewMode: ViewMode
  ) => {
    if (newViewMode !== null) {
      setViewMode(newViewMode);
    }
  };
  const generateBackgroundStyle = (background: any, bodyImage?: any) => {
    if (!background) return { backgroundColor: "#ffffff" };

    const baseStyle: any = {};

    // Handle background image if provided
    if (bodyImage?.enable && bodyImage?.src) {
      baseStyle.backgroundImage = `url(${bodyImage.src})`;
      baseStyle.backgroundSize = "cover"; // Ensures image covers entire area
      baseStyle.backgroundPosition = "center center"; // Centers the image
      baseStyle.backgroundRepeat = "no-repeat";
      baseStyle.backgroundAttachment = "local"; // Image scrolls with content

      // Ensure the image covers the entire height and width
      baseStyle.minHeight = "100%";
      baseStyle.minWidth = "100%";
    }

    // Handle background color/gradient
    if (background.gradient) {
      const gradientStyle = `linear-gradient(135deg, ${
        background.bgColor1 || "#ffffff"
      }, ${background.bgColor2 || "#f0f0f0"})`;

      // If there's both image and gradient, combine them
      if (bodyImage?.enable && bodyImage?.src) {
        baseStyle.background = `${gradientStyle}, url(${bodyImage.src})`;
        baseStyle.backgroundBlendMode = "multiply"; // Better blending for readability
        baseStyle.backgroundSize = "cover, cover";
        baseStyle.backgroundPosition = "center, center";
        baseStyle.backgroundRepeat = "no-repeat, no-repeat";
      } else {
        baseStyle.background = gradientStyle;
      }
    } else {
      baseStyle.backgroundColor = background.bgColor1 || "#ffffff";
    }

    return baseStyle;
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

  // Compute a responsive header minHeight based on logo/text sizes and view mode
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

  // Base minimum height, with special consideration for centered layouts and view mode
  const computedMin = Math.max(
    logoHeight,
    textHeightApprox,
    isCentered
      ? logoHeight +
          textHeightApprox +
          (headerStyle === templateStyle.Type4 ? 10 : 10)
      : 100
  );

  const responsiveHeaderMinHeight =
    viewMode === "mobile"
      ? Math.round(computedMin * 0.6 * heightMultiplier) + additionalHeight
      : Math.round(computedMin * 0.8 * heightMultiplier) + additionalHeight;

  return (
    <>
      {/* View Mode Selector */}
      <ViewModeSelector>
        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={handleViewModeChange}
          aria-label="view mode"
          size="small"
          sx={{
            border: "1px solid #e0e0e0",
            borderRadius: "4px",
            "& .MuiToggleButton-root": {
              border: "none",
              borderRadius: "4px",
              padding: "4px 16px",
              textTransform: "none",
              fontWeight: 500,
              "&.Mui-selected": {
                backgroundColor: theme.palette.primary.main,
                color: "white",

                "& .MuiSvgIcon-root": {
                  color: "white !important",
                },
                "&:hover": {
                  backgroundColor: theme.palette.primary.main,
                },
              },
            },
          }}
        >
          <ToggleButton value="web" aria-label="web view">
            <Tooltip title="Desktop View">
              <DesktopWindowsOutlinedIcon fontSize="small" />
            </Tooltip>
          </ToggleButton>
          <ToggleButton value="mobile" aria-label="mobile view">
            <Tooltip title="Mobile View">
              <PhoneAndroidIcon fontSize="small" />
            </Tooltip>
          </ToggleButton>
        </ToggleButtonGroup>
      </ViewModeSelector>

      {/* Preview Container */}
      <PreviewWrapper>
        {/* Device Frame with Preview */}
        <DeviceFrame viewMode={viewMode} footerEnabled={footerEnabled}>
          <PreviewContainer viewMode={viewMode} footerEnabled={footerEnabled}>
            {/* Header Section */}
            {templateData.header?.enable && (
              <Box
                sx={{
                  ...generateBackgroundStyle(
                    templateData.header.design.background
                  ),
                  p:
                    viewMode === "mobile"
                      ? headerStyle === templateStyle.Type4
                        ? "19px 12px"
                        : "20px 16px"
                      : headerStyle === templateStyle.Type4
                      ? "10px 20px"
                      : "24px 24px",
                  borderRadius: "8px 8px 0 0",
                  borderBottom: "1px solid #E5E7EB",
                  minHeight:
                    headerStyle === templateStyle.Type4
                      ? viewMode === "mobile"
                        ? responsiveHeaderMinHeight * 0.6
                        : responsiveHeaderMinHeight * 0.6
                      : responsiveHeaderMinHeight,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                }}
              >
                <Grid
                  container
                  spacing={isCentered ? 0 : viewMode === "mobile" ? 1.5 : 2}
                  sx={{
                    flexDirection:
                      isCentered && headerStyle !== templateStyle.Type4
                        ? "column"
                        : headerStyle === templateStyle.Type2
                        ? "row-reverse"
                        : "row",
                    alignItems: "center",
                    justifyContent:
                      headerStyle === templateStyle.Type4
                        ? "flex-start"
                        : isCentered
                        ? "center"
                        : "space-between",
                    gap: headerStyle === templateStyle.Type4 ? 4 : 0,
                  }}
                >
                  {/* Avatar / Image */}
                  <Grid
                    item
                    xs={12}
                    sm={
                      isCentered && headerStyle !== templateStyle.Type4
                        ? 12
                        : "auto"
                    }
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mb:
                        isCentered && headerStyle !== templateStyle.Type4
                          ? 2
                          : 0,
                      mt: 0,
                    }}
                  >
                    {templateData.header.design.logo?.enable !== false && (
                      <Box
                        component="img"
                        src={
                          templateData.header.design.logo?.src &&
                          templateData.header.design.logo.src.trim() !== ""
                            ? templateData.header.design.logo.src
                            : theme.palette.mode === "light"
                            ? site_landing_light
                            : site_landing_dark
                        }
                        alt="Logo"
                        onError={(e: any) => {
                          e.target.onerror = null;
                          e.target.src =
                            theme.palette.mode === "light"
                              ? site_landing_light
                              : site_landing_dark;
                        }}
                        sx={{
                          width:
                            viewMode === "mobile"
                              ? Math.round(
                                  0.6 *
                                    (templateData.header.design.logo?.width ||
                                      200)
                                )
                              : templateData.header.design.logo?.width || 200,
                          height:
                            viewMode === "mobile"
                              ? Math.round(
                                  0.6 *
                                    (templateData.header.design.logo?.height ||
                                      80)
                                )
                              : templateData.header.design.logo?.height || 80,
                          objectFit: "contain",
                          display: "block",
                        }}
                      />
                    )}
                  </Grid>

                  {/* Text content */}
                  <Grid
                    item
                    xs={12}
                    sm={
                      isCentered && headerStyle !== templateStyle.Type4
                        ? 12
                        : true
                    }
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flex:
                        isCentered && headerStyle !== templateStyle.Type4
                          ? "none"
                          : 1,
                    }}
                  >
                    <Box
                      sx={{
                        textAlign:
                          headerStyle === templateStyle.Type4
                            ? "start"
                            : isCentered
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
                          ...generateTextStyle(
                            templateData.header.design.title
                          ),
                          fontSize:
                            viewMode === "mobile"
                              ? Math.round(
                                  0.6 *
                                    (templateData.header.design.title?.size ||
                                      26)
                                )
                              : templateData.header.design.title?.size || 26,
                          mb: headerStyle === templateStyle.Type4 ? 0.4 : 0.5,
                          lineHeight: 1.3,
                          fontWeight: templateData.header.design.title
                            ?.style?.[1]
                            ? "bold"
                            : 700,
                        }}
                      >
                        {templateData.header?.values?.title ||
                          "User Lifestyle & Preferences Survey"}
                      </Typography>
                      <Typography
                        sx={{
                          ...generateTextStyle(
                            templateData.header.design.subtitle
                          ),
                          fontSize:
                            viewMode === "mobile"
                              ? Math.round(
                                  0.6 *
                                    (templateData.header.design.subtitle
                                      ?.size || 15)
                                )
                              : templateData.header.design.subtitle?.size || 15,
                          lineHeight: 1.4,
                          fontWeight: templateData.header.design.subtitle
                            ?.style?.[1]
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
                  templateData.body?.design?.background ||
                    templateData.questionnaire?.design.background || {
                      gradient: false,
                      bgColor1: "#ffffff",
                    },
                  templateData.body?.design?.image
                ),
                p: viewMode === "mobile" ? "10px 8px" : "20px 16px",
                flex: footerEnabled ? 1 : undefined,
                overflowY: viewMode === "mobile" ? "visible" : "auto",
                position: "relative",
                display: "flex",
                flexDirection: "column",
                minHeight:
                  viewMode === "mobile"
                    ? "auto"
                    : footerEnabled
                    ? "100%"
                    : undefined,
              }}
            >
              {/* Sample Questions Preview */}
              {templateData.body.values?.questions?.map(
                (questionData, index) => (
                  <QuestionCard
                    key={questionData.id}
                    viewMode={viewMode}
                    primaryColor={templateData.primary_color}
                  >
                    {/* Question Header with Number and Text */}
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: viewMode === "mobile" ? 1 : 2,
                        mb: viewMode === "mobile" ? 1 : 2,
                      }}
                    >
                      {/* Question Number Circle */}
                      <QuestionNumber
                        viewMode={viewMode}
                        primaryColor={templateData.primary_color}
                      >
                        {index + 1}
                      </QuestionNumber>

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
                            fontSize:
                              viewMode === "mobile"
                                ? Math.round(
                                    0.75 *
                                      (templateData.questionnaire?.design
                                        .question?.size || 18)
                                  )
                                : templateData.questionnaire?.design.question
                                    ?.size || 18,
                            mb: 0.5,
                            fontWeight: 600,
                            lineHeight: 1.4,
                            display: "flex",
                            alignItems: "center",
                            gap: 0.5,
                            wordBreak: "break-word",
                          }}
                        >
                          {questionData.question}
                          {questionData.required && (
                            <span
                              style={{
                                color: "#EF4444",
                                fontSize:
                                  viewMode === "mobile" ? "14px" : "18px",
                              }}
                            >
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
                              fontSize:
                                viewMode === "mobile"
                                  ? Math.round(
                                      0.8 *
                                        (templateData.questionnaire?.design
                                          .subtext?.size || 14)
                                    )
                                  : templateData.questionnaire?.design.subtext
                                      ?.size || 14,
                              mb: 0,
                              lineHeight: 1.4,
                              wordBreak: "break-word",
                            }}
                          >
                            {questionData.subtext}
                          </Typography>
                        )}
                      </Box>
                    </Box>

                    {/* Answer Options */}
                    <Box sx={{ ml: viewMode === "mobile" ? 2 : 5 }}>
                      {questionData.type === "select" ? (
                        <Box
                          sx={{
                            p: viewMode === "mobile" ? "12px 16px" : 1,
                            border: "2px solid #E5E7EB",
                            borderRadius: "8px",
                            backgroundColor: "#F9FAFB",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                            minHeight: viewMode === "mobile" ? "44px" : "auto", // Better touch targets on mobile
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
                              fontSize:
                                viewMode === "mobile"
                                  ? Math.round(
                                      0.8 *
                                        (templateData.questionnaire?.design
                                          .answers?.size || 15)
                                    )
                                  : templateData.questionnaire?.design.answers
                                      ?.size || 15,
                              fontWeight: 400,
                            }}
                          >
                            Select an option
                          </Typography>
                          <Box
                            sx={{
                              width: 0,
                              height: 0,
                              borderLeft:
                                viewMode === "mobile"
                                  ? "4px solid transparent"
                                  : "5px solid transparent",
                              borderRight:
                                viewMode === "mobile"
                                  ? "4px solid transparent"
                                  : "5px solid transparent",
                              borderTop:
                                viewMode === "mobile"
                                  ? "5px solid #9CA3AF"
                                  : "6px solid #9CA3AF",
                            }}
                          />
                        </Box>
                      ) : (
                        questionData.options?.map((option, optionIndex) => (
                          <Box
                            key={optionIndex}
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              mb: viewMode === "mobile" ? 1 : 1.5,
                              p: viewMode === "mobile" ? "8px 4px" : 1.5,
                              borderRadius: "8px",
                              cursor: "pointer",
                              border: "1px solid transparent",
                              transition: "all 0.2s ease",
                              minHeight:
                                viewMode === "mobile" ? "44px" : "auto", // Better touch targets on mobile
                              "&:hover": {
                                backgroundColor: "#F8FAFC",
                                borderColor: "#E5E7EB",
                              },
                              ...(optionIndex === 0 && {
                                backgroundColor: "#F8FAFC",
                                borderColor:
                                  templateData.primary_color ||
                                  theme.palette.primary.main,
                              }),
                            }}
                          >
                            <Box
                              sx={{
                                width: viewMode === "mobile" ? 16 : 18,
                                height: viewMode === "mobile" ? 16 : 18,
                                borderRadius:
                                  questionData.type === "radio" ? "50%" : "3px",
                                border: "2px solid #D1D5DB",
                                mr: viewMode === "mobile" ? 1.5 : 2.5,
                                backgroundColor:
                                  optionIndex === 0
                                    ? templateData.primary_color ||
                                      theme.palette.primary.main
                                    : "transparent",
                                borderColor:
                                  optionIndex === 0
                                    ? templateData.primary_color ||
                                      theme.palette.primary.main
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
                                    width: viewMode === "mobile" ? 6 : 8,
                                    height: viewMode === "mobile" ? 6 : 8,
                                    backgroundColor: "white",
                                    borderRadius:
                                      questionData.type === "radio"
                                        ? "50%"
                                        : "2px",
                                  }}
                                />
                              )}
                            </Box>
                            <Typography
                              variant="body1"
                              sx={{
                                ...generateTextStyle(
                                  templateData.questionnaire?.design
                                    .answers || {
                                    font: "Inter, Arial, sans-serif",
                                    style: [0, 0, 0],
                                    color: "#374151",
                                    size: 15,
                                  }
                                ),
                                fontSize:
                                  viewMode === "mobile"
                                    ? Math.round(
                                        0.8 *
                                          (templateData.questionnaire?.design
                                            .answers?.size || 15)
                                      )
                                    : templateData.questionnaire?.design.answers
                                        ?.size || 15,
                                fontWeight: 400,
                                lineHeight: 1.4,
                                wordBreak: "break-word",
                              }}
                            >
                              {option}
                            </Typography>
                          </Box>
                        ))
                      )}
                    </Box>
                  </QuestionCard>
                )
              )}
            </Box>

            {/* Footer Section */}
            {templateData.footer?.enable && (
              <Box
                sx={{
                  ...generateBackgroundStyle(
                    templateData.footer.design.background
                  ),
                  p: viewMode === "mobile" ? "12px 8px" : "20px 24px",
                  textAlign: "center",
                  borderRadius: "0 0 8px 8px",
                  borderTop: "1px solid #E5E7EB",
                  minHeight: viewMode === "mobile" ? "50px" : "60px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-around",
                  flexShrink: 0,
                  marginTop: "auto",
                }}
              >
                {templateData.footer.design.logo?.enable !== false && (
                  <Box
                    component="img"
                    src={
                      templateData.footer.design.logo?.src &&
                      templateData.footer.design.logo.src.trim() !== ""
                        ? templateData.footer.design.logo.src
                        : theme.palette.mode === "light"
                        ? site_landing_light
                        : site_landing_dark
                    }
                    alt="Footer Logo"
                    onError={(e: any) => {
                      e.target.onerror = null;
                      e.target.src =
                        theme.palette.mode === "light"
                          ? site_landing_light
                          : site_landing_dark;
                    }}
                    sx={{
                      width:
                        viewMode === "mobile"
                          ? Math.round(
                              0.7 *
                                (templateData.footer.design.logo?.width || 80)
                            )
                          : templateData.footer.design.logo?.width || 80,
                      height:
                        viewMode === "mobile"
                          ? Math.round(
                              0.7 *
                                (templateData.footer.design.logo?.height || 40)
                            )
                          : templateData.footer.design.logo?.height || 40,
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
                    fontSize:
                      viewMode === "mobile"
                        ? Math.round(
                            0.85 *
                              (templateData.footer.design.company?.size || 14)
                          )
                        : templateData.footer.design.company?.size || 14,
                    fontWeight: 400,
                    wordBreak: "break-word",
                    textAlign: "center",
                  }}
                >
                  {templateData.footer?.values?.companyText ||
                    "© 2023 Company Name. All rights reserved."}
                </Typography>
              </Box>
            )}
          </PreviewContainer>
        </DeviceFrame>
      </PreviewWrapper>
    </>
  );
};

export default QuizTemplatePreview;
