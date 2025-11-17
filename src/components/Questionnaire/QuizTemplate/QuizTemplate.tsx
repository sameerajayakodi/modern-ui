import React, { useState, useCallback, useRef, useEffect } from "react";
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
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
  Alert,
} from "@mui/material";
import {
  ExpandMore,
  Save,
  Refresh,
  Palette,
  TextFields,
  ViewQuilt,
  Image as ImageIcon,
  FormatBold,
  FormatItalic,
  FormatUnderlined,
} from "@mui/icons-material";
import { styled } from "@mui/material/styles";
import {
  template,
  templateStyle,
  createDefaultTemplate,
} from "../../../assets/api/template";
import QuizTemplatePreview from "./QuizTemplatePreview";
import ImageReplaceComponent from "../../../utils/ui-components/FormsUI/ImageReplace/ImageReplaceComponent";
import { Formik, useFormikContext } from "formik";
import UtilsColorPicker from "../../../utils/ui-components/FormsUI/ColorPicker";
import { TemplateService } from "../../../assets/_services/template-service";
import { openSnackBar } from "../../../utils/ui-components/CustomSnackBar";

// Styled components
const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  margin: theme.spacing(0),
  backgroundColor: theme.palette.background.paper,
}));

const StyledTab = styled(Tab)(({ theme }) => ({
  "&:hover": {
    backgroundColor: theme.palette.action.hover,
    color: theme.palette.text.primary,
    borderRadius: theme.spacing(0.75),
  },
  "&.Mui-selected": {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText,
    "&:hover": {
      backgroundColor: "#c4acfdff",
    },
  },
  "& .MuiTab-iconWrapper": {
    marginBottom: theme.spacing(0.5),
    fontSize: "1.25rem",
  },
}));

// Adapter to use the shared utils ColorPicker (Formik-based) in this editor
type FormikColorPickerProps = {
  label: string;
  value: string;
  onChange: (newColor: string) => void;
};

const normalizeColor = (input: string): string => {
  if (!input) return "#000000";
  // Already hex
  if (input.startsWith("#")) {
    // Normalize short forms like #rgb or #rgba to full length if needed
    if (input.length === 4 || input.length === 5) {
      const r = input[1];
      const g = input[2];
      const b = input[3];
      const a = input.length === 5 ? input[4] : "f";
      return `#${r}${r}${g}${g}${b}${b}${a}${a}`.toLowerCase();
    }
    return input.toLowerCase();
  }
  // rgba(r,g,b,a) or rgb(r,g,b)
  const rgbaMatch = input
    .replace(/\s+/g, "")
    .match(/^rgba?\((\d{1,3}),(\d{1,3}),(\d{1,3})(?:,([01]?(?:\.\d+)?))?\)$/i);
  if (rgbaMatch) {
    const r = Math.min(255, Math.max(0, parseInt(rgbaMatch[1], 10)));
    const g = Math.min(255, Math.max(0, parseInt(rgbaMatch[2], 10)));
    const b = Math.min(255, Math.max(0, parseInt(rgbaMatch[3], 10)));
    const aFloat = rgbaMatch[4] !== undefined ? parseFloat(rgbaMatch[4]) : 1;
    const a = Math.round(Math.min(1, Math.max(0, aFloat)) * 255);
    const toHex = (n: number) => n.toString(16).padStart(2, "0");
    return `#${toHex(r)}${toHex(g)}${toHex(b)}${toHex(a)}`.toLowerCase();
  }
  return input;
};

const FormikValueWatcher: React.FC<{ onChange: (val: string) => void }> = ({
  onChange,
}) => {
  const { values } = useFormikContext<{ color: string }>();
  const prev = useRef(values.color);
  useEffect(() => {
    if (values.color !== prev.current) {
      prev.current = values.color;
      onChange(values.color);
    }
  }, [values.color, onChange]);
  return null;
};

const FormikColorPicker: React.FC<FormikColorPickerProps> = ({
  label,
  value,
  onChange,
}) => {
  return (
    <Formik
      initialValues={{ color: value }}
      enableReinitialize
      onSubmit={() => {}}
    >
      {/* The utils ColorPicker renders label + swatch and manages its own popover. */}
      <div>
        <UtilsColorPicker name="color" label={label} />
        <FormikValueWatcher
          onChange={(val) => {
            onChange(normalizeColor(val));
          }}
        />
      </div>
    </Formik>
  );
};

const FormatButton = styled(Button)(({ theme }) => ({
  minWidth: "32px",
  width: "32px",
  height: "32px",
  padding: "4px",
  margin: "0 2px",
  borderRadius: "4px",
  border: "1px solid #e0e0e0",
  backgroundColor: "#fff",
  color: "#424242",
  fontSize: "14px",
  fontWeight: "normal",
  textTransform: "none",
  "&:hover": {
    backgroundColor: "#f5f5f5",
    borderColor: "#bdbdbd",
  },
  "&.active": {
    backgroundColor: theme.palette.primary.main,
    color: "#fff",
    borderColor: theme.palette.primary.main,
    "&:hover": {
      backgroundColor: theme.palette.primary.main,
    },
  },
  "& .MuiButton-startIcon": {
    margin: 0,
    fontSize: "16px",
  },
}));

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
  const [templates, setTemplates] = useState<template[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Load templates from API on component mount
  useEffect(() => {
    loadTemplates();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const loadTemplates = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await TemplateService.getTemplates();

      if (result.isSuccess && result.data) {
        console.log("Loaded templates:", result.data); // Debug log
        setTemplates(result.data);
        // Only set the first template as default on initial load
        if (result.data.length > 0 && isInitialLoad) {
          console.log(
            "Setting initial template with primary_color:",
            result.data[0].primary_color
          ); // Debug log
          setTemplateData(result.data[0]);
        }
        setError(null); // Clear any previous errors
      } else {
        setError(result.error || "Failed to load templates");
        // Keep the current default template if API fails
      }
    } catch (err) {
      setError("Failed to load templates");
      console.error("Error loading templates:", err);
      // Keep the current default template if API fails
    } finally {
      setLoading(false);
      setIsInitialLoad(false);
    }
  };

  // Debounce utility function
  const debounceRef = useRef<{ [key: string]: NodeJS.Timeout }>({});

  const debounceColorUpdate = useCallback(
    (
      section: string,
      subsection: string,
      field: string,
      value: any,
      delay: number = 16
    ) => {
      const key = `${section}-${subsection}-${field}`;

      // Clear previous timeout
      if (debounceRef.current[key]) {
        clearTimeout(debounceRef.current[key]);
      }

      // Set new timeout
      debounceRef.current[key] = setTimeout(() => {
        setTemplateData((prev: any) => {
          // Early return if the value hasn't changed
          const currentValue = prev[section]?.[subsection]?.[field];
          if (currentValue === value) return prev;

          return {
            ...prev,
            [section]: {
              ...prev[section],
              [subsection]: {
                ...prev[section]?.[subsection],
                [field]: value,
              },
            },
          };
        });
        delete debounceRef.current[key];
      }, delay);
    },
    []
  );

  const [localColors, setLocalColors] = useState<{ [key: string]: string }>({});

  const handleColorChange = useCallback(
    (
      section: string,
      subsection: string,
      field: string,
      colorKey: string,
      newColor: string,
      currentValue: any
    ) => {
      const localKey = `${section}-${subsection}-${field}-${colorKey}`;

      // Update local state immediately for instant visual feedback
      setLocalColors((prev) => ({
        ...prev,
        [localKey]: newColor,
      }));

      // Debounce the actual state update
      const updatedValue = {
        ...currentValue,
        [colorKey]: newColor,
      };

      debounceColorUpdate(section, subsection, field, updatedValue);
    },
    [debounceColorUpdate]
  );

  const getDisplayColor = useCallback(
    (
      section: string,
      subsection: string,
      field: string,
      colorKey: string,
      fallbackColor: string
    ) => {
      const localKey = `${section}-${subsection}-${field}-${colorKey}`;
      const currentValue = templateData[section]?.[subsection]?.[field];

      return localColors[localKey] || currentValue?.[colorKey] || fallbackColor;
    },
    [localColors, templateData]
  );
  useEffect(() => {
    const timeoutRef = debounceRef.current;
    return () => {
      Object.values(timeoutRef).forEach((timeout) => {
        if (timeout) clearTimeout(timeout);
      });
    };
  }, []);

  // Google font
  const googleFonts = [
    "Arial",
    "Helvetica",
    "Times New Roman",
    "Georgia",
    "Verdana",
    "Inter",
    "Roboto",
    "Open Sans",
    "Lato",
    "Montserrat",
    "Source Sans Pro",
    "Raleway",
    "PT Sans",
    "Lora",
    "Merriweather",
    "Poppins",
    "Playfair Display",
    "Ubuntu",
    "Nunito",
    "Oswald",
    "Work Sans",
    "Crimson Text",
    "Libre Baskerville",
  ];

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const updateNestedField = useCallback(
    (section: string, subsection: string, field: string, value: any) => {
      setTemplateData((prev: any) => {
        const currentValue = prev[section]?.[subsection]?.[field];
        if (currentValue === value) return prev;

        return {
          ...prev,
          [section]: {
            ...prev[section],
            [subsection]: {
              ...prev[section]?.[subsection],
              [field]: value,
            },
          },
        };
      });
    },
    []
  );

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
            <FormikColorPicker
              label="Primary Color"
              value={getDisplayColor(
                section,
                subsection,
                "background",
                "bgColor1",
                "#ffffff"
              )}
              onChange={(newColor) =>
                handleColorChange(
                  section,
                  subsection,
                  "background",
                  "bgColor1",
                  newColor,
                  background
                )
              }
            />
          </Grid>
          {background.gradient && (
            <Grid item xs={6}>
              <FormikColorPicker
                label="Secondary Color"
                value={getDisplayColor(
                  section,
                  subsection,
                  "background",
                  "bgColor2",
                  "#f0f0f0"
                )}
                onChange={(newColor) =>
                  handleColorChange(
                    section,
                    subsection,
                    "background",
                    "bgColor2",
                    newColor,
                    background
                  )
                }
              />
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
            <FormControl fullWidth>
              <InputLabel
                id={`font-family-label-${section}-${subsection}-${field}`}
              >
                Font Family
              </InputLabel>
              <Select
                labelId={`font-family-label-${section}-${subsection}-${field}`}
                value={wording.font || "Arial"}
                label="Font Family"
                onChange={(e) =>
                  updateNestedField(section, subsection, field, {
                    ...wording,
                    font: e.target.value,
                  })
                }
              >
                {googleFonts.map((font) => {
                  // Create proper font family with fallbacks
                  const fontFamily = font.includes(" ")
                    ? `"${font}", sans-serif`
                    : `${font}, sans-serif`;

                  return (
                    <MenuItem
                      key={font}
                      value={font}
                      sx={{
                        fontFamily: fontFamily,
                        fontSize: "14px",
                        "&:hover": {
                          backgroundColor: "rgba(0, 0, 0, 0.04)",
                        },
                      }}
                    >
                      {font}
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormikColorPicker
              label="Color"
              value={getDisplayColor(
                section,
                subsection,
                field,
                "color",
                "#333333"
              )}
              onChange={(newColor) =>
                handleColorChange(
                  section,
                  subsection,
                  field,
                  "color",
                  newColor,
                  wording
                )
              }
            />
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
            <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
              <Typography variant="body2" sx={{ marginRight: 1 }}>
                Format:
              </Typography>
              <FormatButton
                className={wording.style?.[1] === 1 ? "active" : ""}
                onClick={() =>
                  updateWordingStyle(
                    section,
                    subsection,
                    field,
                    1,
                    wording.style?.[1] === 1 ? 0 : 1
                  )
                }
                startIcon={<FormatBold />}
              />
              <FormatButton
                className={wording.style?.[0] === 1 ? "active" : ""}
                onClick={() =>
                  updateWordingStyle(
                    section,
                    subsection,
                    field,
                    0,
                    wording.style?.[0] === 1 ? 0 : 1
                  )
                }
                startIcon={<FormatItalic />}
              />
              <FormatButton
                className={wording.style?.[2] === 1 ? "active" : ""}
                onClick={() =>
                  updateWordingStyle(
                    section,
                    subsection,
                    field,
                    2,
                    wording.style?.[2] === 1 ? 0 : 1
                  )
                }
                startIcon={<FormatUnderlined />}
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

  const updateImageEnable = (
    section: string,
    subsection: string,
    field: string,
    enable: boolean
  ) => {
    setTemplateData((prev) => ({
      ...prev,
      [section]: prev[section]
        ? {
            ...prev[section],
            [subsection]: {
              ...prev[section][subsection],
              [field]: {
                ...prev[section][subsection][field],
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

    const handleLogoEnableChange = (enable: boolean) => {
      if (field === "logo") {
        updateLogoEnable(section, enable);
      } else {
        updateImageEnable(section, subsection, field, enable);
      }
    };

    const handleImageUpload = (imageData: {
      src: string;
      width: number;
      height: number;
    }) => {
      updateNestedField(section, subsection, field, {
        ...logoData,
        ...imageData,
        enable: true, // Automatically enable when image is uploaded
      });
    };

    const handleDimensionChange = (
      dimension: "width" | "height",
      value: number
    ) => {
      updateNestedField(section, subsection, field, {
        ...logoData,
        [dimension]: value,
      });
    };

    return (
      <ImageReplaceComponent
        label={label}
        logoData={logoData}
        isLogoEnabled={isLogoEnabled}
        section={section}
        onLogoEnableChange={handleLogoEnableChange}
        onImageUpload={handleImageUpload}
        onDimensionChange={handleDimensionChange}
      />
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
        id: templateStyle.Type4,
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

  const handleSaveTemplate = async () => {
    if (!templateData?._id) {
      setError("No template selected to save.");
      return;
    }

    console.log(
      "Saving template with primary_color:",
      templateData.primary_color
    ); // Debug log

    setLoading(true);
    setError(null);

    try {
      const result = await TemplateService.updateTemplate(
        templateData._id,
        templateData
      );
      console.log("Updated template data:", result.data);

      if (result.isSuccess) {
        // Find the index of the updated template
        const index = templates.findIndex((t) => t._id === templateData._id);
        if (index !== -1) {
          // Update the template in the local list
          const updatedTemplates = [...templates];
          updatedTemplates[index] = {
            ...updatedTemplates[index],
            ...templateData,
          };
          setTemplates(updatedTemplates);
          console.log(
            "Updated local templates array:",
            updatedTemplates[index]
          ); // Debug log
        }

        openSnackBar("Template saved successfully.", "success", 3000);
      } else {
        openSnackBar("Failed to save template.", "error", 5000);
      }
    } catch (err) {
      openSnackBar(
        "An unexpected error occurred while saving the template.",
        "error",
        5000
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetTemplate = () => {
    // Reset to default template using the helper function
    setTemplateData(createDefaultTemplate());
  };

  const handleLoadTemplate = (template: template) => {
    setTemplateData(template);
  };

  // Show loading state during initial load to prevent flash of default template
  if (loading && isInitialLoad) {
    return (
      <Box sx={{ maxWidth: "100%", margin: "auto", p: 3 }}>
        <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
          Quiz Template Editor
        </Typography>
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "400px",
          }}
        >
          <Box sx={{ textAlign: "center" }}>
            <CircularProgress size={48} sx={{ mb: 2 }} />
            <Typography variant="body1" color="text.secondary">
              Loading templates...
            </Typography>
          </Box>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: "100%", margin: "auto", p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 1 }}>
        Quiz Template Editor
      </Typography>

      {error && error.includes("Authentication") && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          <Typography variant="body2">
            Template loading requires authentication. You can still use the
            editor with the default template, but saving will require proper
            authentication.
          </Typography>
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Left Panel - Editor Controls */}
        <Grid item xs={12} lg={6}>
          <StyledPaper>
            <Box sx={{ borderColor: "divider", mb: 1 }}>
              <Tabs value={activeTab} onChange={handleTabChange}>
                <StyledTab icon={<ViewQuilt />} label="Layout" />
                <StyledTab icon={<Palette />} label="Colors" />
                <StyledTab icon={<TextFields />} label="Typography" />
                <StyledTab icon={<ImageIcon />} label="Images" />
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
                Color Settings
              </Typography>

              {/* Primary Color Section */}
              <Accordion defaultExpanded>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography>
                    Primary Color
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Box sx={{ mb: 2 }}>
                    {/* <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 1 }}
                    >
                      This color will be used for question numbers, question
                      card borders, and selected radio/checkbox options
                    </Typography> */}
                     
                    <FormikColorPicker
                      label="Primary Color"
                      value={templateData.primary_color || "#6366f1"}
                      onChange={(newColor) => {
                        console.log("Primary color changed to:", newColor); // Debug log
                        setTemplateData((prev) => ({
                          ...prev,
                          primary_color: newColor,
                        }));
                      }}
                    />
                  </Box>
                </AccordionDetails>
              </Accordion>

              <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                Background Color Settings
              </Typography>

              <Accordion>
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
                  {renderBackgroundControls("body")}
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
                  <Typography>Body Image</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  {renderImageControls("body", "design", "image", "Body Image")}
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

            {/* Template Selection */}
            <Box sx={{ mt: 3, mb: 2 }}>
              <Typography variant="h6" gutterBottom>
                Load Existing Template
              </Typography>
              {loading ? (
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <CircularProgress size={24} />
                  <Typography variant="body2">Loading templates...</Typography>
                </Box>
              ) : error ? (
                <Alert severity="warning" sx={{ mb: 2 }}>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    {error}
                  </Typography>
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <Button
                      size="small"
                      onClick={loadTemplates}
                      variant="outlined"
                    >
                      Retry
                    </Button>
                    <Button
                      size="small"
                      onClick={() => setError(null)}
                      variant="text"
                    >
                      Continue with Default
                    </Button>
                  </Box>
                </Alert>
              ) : templates.length > 0 ? (
                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel id="template-select-label">
                    Select Template
                  </InputLabel>
                  <Select
                    labelId="template-select-label"
                    value=""
                    label="Select Template"
                    onChange={(e) => {
                      const selectedIndex = parseInt(e.target.value as string);
                      if (!isNaN(selectedIndex) && templates[selectedIndex]) {
                        handleLoadTemplate(templates[selectedIndex]);
                      }
                    }}
                  >
                    {templates.map((template, index) => (
                      <MenuItem key={template._id || index} value={index}>
                        {template.name || `Template ${index + 1}`}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              ) : (
                <Alert severity="info" sx={{ mb: 2 }}>
                  <Typography variant="body2">
                    No saved templates found. You can create and save a new
                    template using the editor below.
                  </Typography>
                </Alert>
              )}
            </Box>

            {/* Action Buttons */}
            <Box sx={{ mt: 3, display: "flex", gap: 2, flexWrap: "wrap" }}>
              <Button
                variant="contained"
                color="primary"
                startIcon={loading ? <CircularProgress size={16} /> : <Save />}
                onClick={handleSaveTemplate}
                disabled={loading || !templateData?._id}
                sx={{ mr: 1 }}
              >
                Update Template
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
