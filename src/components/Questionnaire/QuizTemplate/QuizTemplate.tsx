import React, { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Grid,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  Switch,
  FormControlLabel,
  Button,
  Slider,
  Tabs,
  Tab,
} from "@mui/material";
import {
  ExpandMore,
  Save,
  Refresh,
  Palette,
  TextFields,
  ViewQuilt,
  Image as ImageIcon,
} from "@mui/icons-material";
import { styled } from "@mui/material/styles";
import {
  template,
  templateStyle,
  createDefaultTemplate,
} from "../../../assets/api/template";
import QuizTemplatePreview from "./QuizTemplatePreview";

// Styled components
const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  margin: theme.spacing(0),
  backgroundColor: theme.palette.background.paper,
}));

const ColorPicker = styled("input")({
  width: "60px",
  height: "40px",
  border: "1px solid #ddd",
  borderRadius: "8px",
  cursor: "pointer",
  backgroundColor: "transparent",
  "&::-webkit-color-swatch": {
    border: "none",
    borderRadius: "6px",
  },
  "&::-webkit-color-swatch-wrapper": {
    padding: "2px",
    borderRadius: "6px",
  },
});

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 1 }}>{children}</Box>}
    </div>
  );
}

const QuizTemplateEditor: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [templateData, setTemplateData] = useState<template>(
    createDefaultTemplate()
  );

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const updateNestedField = (
    section: string,
    subsection: string,
    field: string,
    value: any
  ) => {
    setTemplateData((prev: any) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [subsection]: {
          ...prev[section]?.[subsection],
          [field]: value,
        },
      },
    }));
  };

  const updateWordingStyle = (
    section: string,
    subsection: string,
    field: string,
    styleIndex: number,
    value: number
  ) => {
    setTemplateData((prev: any) => {
      const currentField = prev[section]?.[subsection]?.[field];
      if (!currentField) return prev;

      const newStyle = [...(currentField.style || [0, 0, 0])];
      newStyle[styleIndex] = value;

      return {
        ...prev,
        [section]: {
          ...prev[section],
          [subsection]: {
            ...prev[section][subsection],
            [field]: {
              ...currentField,
              style: newStyle,
            },
          },
        },
      };
    });
  };

  const updateHeaderEnable = (enable: boolean) => {
    setTemplateData((prev) => ({
      ...prev,
      header: prev.header ? { ...prev.header, enable } : undefined,
    }));
  };

  const updateFooterEnable = (enable: boolean) => {
    setTemplateData((prev) => ({
      ...prev,
      footer: prev.footer ? { ...prev.footer, enable } : undefined,
    }));
  };

  const updateHeaderValues = (field: string, value: string) => {
    setTemplateData((prev) => ({
      ...prev,
      header: prev.header
        ? {
            ...prev.header,
            values: {
              ...prev.header.values,
              [field]: value,
            },
          }
        : undefined,
    }));
  };

  const renderBackgroundControls = (
    section: string,
    subsection: string = "design"
  ) => {
    const background = templateData[section]?.[subsection]?.background;
    if (!background) return null;

    return (
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Background Settings
        </Typography>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12}>
            <FormControlLabel
              control={
                <Switch
                  checked={background.gradient || false}
                  onChange={(e) =>
                    updateNestedField(section, subsection, "background", {
                      ...background,
                      gradient: e.target.checked,
                    })
                  }
                />
              }
              label="Enable Gradient"
            />
          </Grid>
          <Grid item xs={6}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography variant="body2">Primary Color:</Typography>
              <ColorPicker
                type="color"
                value={background.bgColor1 || "#ffffff"}
                onChange={(e) =>
                  updateNestedField(section, subsection, "background", {
                    ...background,
                    bgColor1: e.target.value,
                  })
                }
              />
            </Box>
          </Grid>
          {background.gradient && (
            <Grid item xs={6}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography variant="body2">Secondary Color:</Typography>
                <ColorPicker
                  type="color"
                  value={background.bgColor2 || "#f0f0f0"}
                  onChange={(e) =>
                    updateNestedField(section, subsection, "background", {
                      ...background,
                      bgColor2: e.target.value,
                    })
                  }
                />
              </Box>
            </Grid>
          )}
        </Grid>
      </Box>
    );
  };

  const renderWordingControls = (
    section: string,
    subsection: string,
    field: string,
    label: string
  ) => {
    const wording = templateData[section]?.[subsection]?.[field];
    if (!wording) return null;

    return (
      <Box sx={{ mb: 3, p: 2, border: "1px solid #e0e0e0", borderRadius: 1 }}>
        <Typography variant="h6" gutterBottom>
          {label} Settings
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <TextField
              fullWidth
              label="Font Family"
              value={wording.font || "Arial"}
              onChange={(e) =>
                updateNestedField(section, subsection, field, {
                  ...wording,
                  font: e.target.value,
                })
              }
            />
          </Grid>
          <Grid item xs={6}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography variant="body2">Color:</Typography>
              <ColorPicker
                type="color"
                value={wording.color || "#333333"}
                onChange={(e) =>
                  updateNestedField(section, subsection, field, {
                    ...wording,
                    color: e.target.value,
                  })
                }
              />
            </Box>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="body2" gutterBottom>
              Font Size: {wording.size || 16}px
            </Typography>
            <Slider
              value={wording.size || 16}
              onChange={(e, value) =>
                updateNestedField(section, subsection, field, {
                  ...wording,
                  size: value,
                })
              }
              min={8}
              max={48}
              valueLabelDisplay="auto"
            />
          </Grid>
          <Grid item xs={12}>
            <Box sx={{ display: "flex", gap: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={wording.style?.[1] === 1}
                    onChange={(e) =>
                      updateWordingStyle(
                        section,
                        subsection,
                        field,
                        1,
                        e.target.checked ? 1 : 0
                      )
                    }
                  />
                }
                label="Bold"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={wording.style?.[0] === 1}
                    onChange={(e) =>
                      updateWordingStyle(
                        section,
                        subsection,
                        field,
                        0,
                        e.target.checked ? 1 : 0
                      )
                    }
                  />
                }
                label="Italic"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={wording.style?.[2] === 1}
                    onChange={(e) =>
                      updateWordingStyle(
                        section,
                        subsection,
                        field,
                        2,
                        e.target.checked ? 1 : 0
                      )
                    }
                  />
                }
                label="Underline"
              />
            </Box>
          </Grid>
        </Grid>
      </Box>
    );
  };

  const updateLogoEnable = (section: string, enable: boolean) => {
    setTemplateData((prev) => ({
      ...prev,
      [section]: prev[section]
        ? {
            ...prev[section],
            design: {
              ...prev[section].design,
              logo: {
                ...prev[section].design.logo,
                enable,
              },
            },
          }
        : undefined,
    }));
  };

  const renderImageControls = (
    section: string,
    subsection: string,
    field: string,
    label: string
  ) => {
    const logoData = templateData[section]?.[subsection]?.[field];
    const isLogoEnabled = logoData?.enable !== false; // Default to true if not specified

    return (
      <Box sx={{ mb: 3, p: 2, border: "1px solid #e0e0e0", borderRadius: 1 }}>
        <Typography variant="h6" gutterBottom>
          {label} Settings
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <FormControlLabel
              control={
                <Switch
                  checked={isLogoEnabled}
                  onChange={(e) => updateLogoEnable(section, e.target.checked)}
                />
              }
              label={`Enable ${label}`}
            />
          </Grid>
          {isLogoEnabled && (
            <>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Image URL"
                  value={logoData?.src || ""}
                  onChange={(e) =>
                    updateNestedField(section, subsection, field, {
                      ...logoData,
                      src: e.target.value,
                    })
                  }
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Width (px)"
                  type="number"
                  value={logoData?.width || (section === "header" ? 200 : 80)}
                  onChange={(e) =>
                    updateNestedField(section, subsection, field, {
                      ...logoData,
                      width:
                        parseInt(e.target.value) ||
                        (section === "header" ? 200 : 80),
                    })
                  }
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Height (px)"
                  type="number"
                  value={logoData?.height || 80}
                  onChange={(e) =>
                    updateNestedField(section, subsection, field, {
                      ...logoData,
                      height: parseInt(e.target.value) || 80,
                    })
                  }
                />
              </Grid>
            </>
          )}
        </Grid>
      </Box>
    );
  };

  const renderHeaderStyleSelector = () => {
    const currentStyle =
      templateData.header?.design.style || templateStyle.Type1;

    const templateOptions = [
      {
        id: templateStyle.Type1,
        name: "Template 01",
        color: "#6366f1", // Blue
        preview: (
          <Box
            sx={{
              width: "100%",
              height: 60,
              backgroundColor: "#6366f1",
              borderRadius: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              color: "white",
            }}
          >
            <Box
              sx={{
                width: "80%",
                height: 6,
                backgroundColor: "rgba(255,255,255,0.8)",
                borderRadius: 0.5,
                mb: 1,
              }}
            />
            <Box
              sx={{
                width: "60%",
                height: 4,
                backgroundColor: "rgba(255,255,255,0.6)",
                borderRadius: 0.5,
                mb: 0.5,
              }}
            />
            <Box
              sx={{
                width: "70%",
                height: 4,
                backgroundColor: "rgba(255,255,255,0.6)",
                borderRadius: 0.5,
                mb: 0.5,
              }}
            />
            <Box
              sx={{
                width: "50%",
                height: 4,
                backgroundColor: "rgba(255,255,255,0.6)",
                borderRadius: 0.5,
              }}
            />
          </Box>
        ),
      },
      {
        id: templateStyle.Type2,
        name: "Template 02",
        color: "#10b981", // Green
        preview: (
          <Box
            sx={{
              width: "100%",
              height: 60,
              backgroundColor: "#10b981",
              borderRadius: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              color: "white",
            }}
          >
            <Box
              sx={{
                width: "80%",
                height: 6,
                backgroundColor: "rgba(255,255,255,0.8)",
                borderRadius: 0.5,
                mb: 1,
              }}
            />
            <Box
              sx={{
                width: "60%",
                height: 4,
                backgroundColor: "rgba(255,255,255,0.6)",
                borderRadius: 0.5,
                mb: 0.5,
              }}
            />
            <Box
              sx={{
                width: "70%",
                height: 4,
                backgroundColor: "rgba(255,255,255,0.6)",
                borderRadius: 0.5,
                mb: 0.5,
              }}
            />
            <Box
              sx={{
                width: "50%",
                height: 4,
                backgroundColor: "rgba(255,255,255,0.6)",
                borderRadius: 0.5,
              }}
            />
          </Box>
        ),
      },
      {
        id: templateStyle.Type3,
        name: "Template 03",
        color: "#6b7280", // Gray
        preview: (
          <Box
            sx={{
              width: "100%",
              height: 60,
              backgroundColor: "#6b7280",
              borderRadius: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              color: "white",
            }}
          >
            <Box
              sx={{
                width: "80%",
                height: 6,
                backgroundColor: "rgba(255,255,255,0.8)",
                borderRadius: 0.5,
                mb: 1,
              }}
            />
            <Box
              sx={{
                width: "60%",
                height: 4,
                backgroundColor: "rgba(255,255,255,0.6)",
                borderRadius: 0.5,
                mb: 0.5,
              }}
            />
            <Box
              sx={{
                width: "70%",
                height: 4,
                backgroundColor: "rgba(255,255,255,0.6)",
                borderRadius: 0.5,
                mb: 0.5,
              }}
            />
            <Box
              sx={{
                width: "50%",
                height: 4,
                backgroundColor: "rgba(255,255,255,0.6)",
                borderRadius: 0.5,
              }}
            />
          </Box>
        ),
      },
      {
        id: templateStyle.Type4 || "Type4",
        name: "Template 04",
        color: "#8b5cf6", // Purple
        preview: (
          <Box
            sx={{
              width: "100%",
              height: 60,
              backgroundColor: "#8b5cf6",
              borderRadius: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              color: "white",
            }}
          >
            <Box
              sx={{
                width: "80%",
                height: 6,
                backgroundColor: "rgba(255,255,255,0.8)",
                borderRadius: 0.5,
                mb: 1,
              }}
            />
            <Box
              sx={{
                width: "60%",
                height: 4,
                backgroundColor: "rgba(255,255,255,0.6)",
                borderRadius: 0.5,
                mb: 0.5,
              }}
            />
            <Box
              sx={{
                width: "70%",
                height: 4,
                backgroundColor: "rgba(255,255,255,0.6)",
                borderRadius: 0.5,
                mb: 0.5,
              }}
            />
            <Box
              sx={{
                width: "50%",
                height: 4,
                backgroundColor: "rgba(255,255,255,0.6)",
                borderRadius: 0.5,
              }}
            />
          </Box>
        ),
      },
    ];

    return (
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Header Style Template
        </Typography>
        <Grid container spacing={2}>
          {templateOptions.map((template) => (
            <Grid item xs={6} sm={3} key={template.id}>
              <Paper
                sx={{
                  p: 2,
                  cursor: "pointer",
                  border:
                    currentStyle === template.id
                      ? `2px solid ${template.color}`
                      : "2px solid transparent",
                  borderRadius: 2,
                  transition: "all 0.2s ease-in-out",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: 3,
                  },
                  backgroundColor:
                    currentStyle === template.id
                      ? `${template.color}08`
                      : "background.paper",
                }}
                onClick={() =>
                  updateNestedField("header", "design", "style", template.id)
                }
              >
                {template.preview}
                <Typography
                  variant="body2"
                  align="center"
                  sx={{
                    mt: 1,
                    fontWeight: currentStyle === template.id ? 600 : 400,
                    color:
                      currentStyle === template.id
                        ? template.color
                        : "text.primary",
                  }}
                >
                  {template.name}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  };

  const handleSaveTemplate = () => {
    console.log("Saving template:", templateData);
    // Here you would typically save to backend or state management
  };

  const handleResetTemplate = () => {
    // Reset to default template using the helper function
    setTemplateData(createDefaultTemplate());
  };

  return (
    <Box sx={{ maxWidth: "100%", margin: "auto", p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 1 }}>
        Quiz Template Editor
      </Typography>

      <Grid container spacing={3}>
        {/* Left Panel - Editor Controls */}
        <Grid item xs={12} lg={6}>
          <StyledPaper>
            <Box sx={{ borderColor: "divider", mb: 1 }}>
              <Tabs value={activeTab} onChange={handleTabChange}>
                <Tab icon={<ViewQuilt />} label="Layout" />
                <Tab icon={<Palette />} label="Colors" />
                <Tab icon={<TextFields />} label="Typography" />
                <Tab icon={<ImageIcon />} label="Images" />
              </Tabs>
            </Box>

            {/* Layout Tab */}
            <TabPanel value={activeTab} index={0}>
              <Typography variant="h6" gutterBottom>
                Template Layout Settings
              </Typography>

              <Accordion defaultExpanded>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography>Header Section</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={templateData.header?.enable || false}
                        onChange={(e) => updateHeaderEnable(e.target.checked)}
                      />
                    }
                    label="Enable Header"
                  />

                  {renderHeaderStyleSelector()}

                  <TextField
                    fullWidth
                    label="Header Title"
                    value={templateData.header?.values?.title || ""}
                    onChange={(e) =>
                      updateHeaderValues("title", e.target.value)
                    }
                    sx={{ mt: 2 }}
                  />

                  <TextField
                    fullWidth
                    label="Header Subtitle"
                    value={templateData.header?.values?.subtitle || ""}
                    onChange={(e) =>
                      updateHeaderValues("subtitle", e.target.value)
                    }
                    sx={{ mt: 2 }}
                  />
                </AccordionDetails>
              </Accordion>

              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography>Footer Section</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={templateData.footer?.enable || false}
                        onChange={(e) => updateFooterEnable(e.target.checked)}
                      />
                    }
                    label="Enable Footer"
                  />

                  <TextField
                    fullWidth
                    label="Footer Text"
                    value={templateData.footer?.values?.companyText || ""}
                    onChange={(e) => {
                      setTemplateData((prev) => ({
                        ...prev,
                        footer: prev.footer
                          ? {
                              ...prev.footer,
                              values: {
                                ...prev.footer.values,
                                companyText: e.target.value,
                              },
                            }
                          : undefined,
                      }));
                    }}
                    sx={{ mt: 2 }}
                    placeholder="© 2023 Company Name. All rights reserved."
                  />
                </AccordionDetails>
              </Accordion>
            </TabPanel>

            {/* Colors Tab */}
            <TabPanel value={activeTab} index={1}>
              <Typography variant="h6" gutterBottom>
                Background Color Settings
              </Typography>

              <Accordion defaultExpanded>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography>Header Background</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  {templateData.header?.enable &&
                    renderBackgroundControls("header")}
                </AccordionDetails>
              </Accordion>

              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography>Quiz Content Background</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  {renderBackgroundControls("questionnaire")}
                </AccordionDetails>
              </Accordion>

              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography>Footer Background</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  {templateData.footer?.enable &&
                    renderBackgroundControls("footer")}
                </AccordionDetails>
              </Accordion>
            </TabPanel>

            {/* Typography Tab */}
            <TabPanel value={activeTab} index={2}>
              <Typography variant="h6" gutterBottom>
                Typography Settings
              </Typography>

              <Accordion defaultExpanded>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography>Header Typography</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  {templateData.header?.enable && (
                    <>
                      {renderWordingControls(
                        "header",
                        "design",
                        "title",
                        "Title"
                      )}
                      {renderWordingControls(
                        "header",
                        "design",
                        "subtitle",
                        "Subtitle"
                      )}
                    </>
                  )}
                </AccordionDetails>
              </Accordion>

              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography>Question Typography</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  {renderWordingControls(
                    "questionnaire",
                    "design",
                    "question",
                    "Question Text"
                  )}
                  {renderWordingControls(
                    "questionnaire",
                    "design",
                    "subtext",
                    "Question Subtext"
                  )}
                  {renderWordingControls(
                    "questionnaire",
                    "design",
                    "answers",
                    "Answer Options"
                  )}
                </AccordionDetails>
              </Accordion>

              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography>Footer Typography</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  {templateData.footer?.enable &&
                    renderWordingControls(
                      "footer",
                      "design",
                      "company",
                      "Company Text"
                    )}
                </AccordionDetails>
              </Accordion>
            </TabPanel>

            {/* Images Tab */}
            <TabPanel value={activeTab} index={3}>
              <Typography variant="h6" gutterBottom>
                Image Settings
              </Typography>

              <Accordion defaultExpanded>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography>Header Logo</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  {templateData.header?.enable &&
                    renderImageControls(
                      "header",
                      "design",
                      "logo",
                      "Header Logo"
                    )}
                </AccordionDetails>
              </Accordion>

              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography>Footer Logo</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  {templateData.footer?.enable &&
                    renderImageControls(
                      "footer",
                      "design",
                      "logo",
                      "Footer Logo"
                    )}
                </AccordionDetails>
              </Accordion>
            </TabPanel>

            {/* Action Buttons */}
            <Box sx={{ mt: 3, display: "flex", gap: 2, flexWrap: "wrap" }}>
              <Button
                variant="contained"
                color="primary"
                startIcon={<Save />}
                onClick={handleSaveTemplate}
              >
                Save Template
              </Button>
              <Button
                variant="outlined"
                color="secondary"
                startIcon={<Refresh />}
                onClick={handleResetTemplate}
              >
                Reset
              </Button>
              <Button
                variant="outlined"
                color="info"
                onClick={() => {
                  const dataStr = JSON.stringify(templateData, null, 2);
                  const dataUri =
                    "data:application/json;charset=utf-8," +
                    encodeURIComponent(dataStr);
                  const exportFileDefaultName = "quiz-template.json";
                  const linkElement = document.createElement("a");
                  linkElement.setAttribute("href", dataUri);
                  linkElement.setAttribute("download", exportFileDefaultName);
                  linkElement.click();
                }}
              >
                Export JSON
              </Button>
              <Button variant="outlined" color="info" component="label">
                Import JSON
                <input
                  type="file"
                  accept=".json"
                  hidden
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        try {
                          const importedData = JSON.parse(
                            event.target?.result as string
                          );
                          setTemplateData(importedData);
                        } catch (error) {
                          console.error("Error parsing JSON:", error);
                          alert("Invalid JSON file");
                        }
                      };
                      reader.readAsText(file);
                    }
                  }}
                />
              </Button>
            </Box>
          </StyledPaper>
        </Grid>

        {/* Right Panel - Preview */}
        <Grid item xs={12} lg={6}>
          <QuizTemplatePreview templateData={templateData} />
        </Grid>
      </Grid>
    </Box>
  );
};

export default QuizTemplateEditor;
