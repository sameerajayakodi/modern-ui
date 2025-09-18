import React, { useRef, useState } from "react";
import {
  Box,
  Typography,
  Grid,
  FormControlLabel,
  Switch,
  TextField,
  Button,
  Avatar,
  Badge,
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import CancelIcon from "@mui/icons-material/Cancel";
import { useTheme } from "@mui/material/styles";
import { IMAGE_SIZE } from "../../../../store/constants";

interface ImageReplaceComponentProps {
  label: string;
  logoData: any;
  isLogoEnabled: boolean;
  section: string;
  onLogoEnableChange: (enable: boolean) => void;
  onImageUpload: (imageData: {
    src: string;
    width: number;
    height: number;
  }) => void;
  onDimensionChange: (field: "width" | "height", value: number) => void;
}

const ImageReplaceComponent: React.FC<ImageReplaceComponentProps> = ({
  label,
  logoData,
  isLogoEnabled,
  section,
  onLogoEnableChange,
  onImageUpload,
  onDimensionChange,
}) => {
  const theme = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    logoData?.src || null
  );
  const [error, setError] = useState<string>("");

  const handleUploadBtnClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setError("");

    if (file) {
      // Validate file size
      if (file.size > IMAGE_SIZE) {
        setError(
          `File size too large. Maximum size is ${Math.round(
            IMAGE_SIZE / (1024 * 1024)
          )}MB`
        );
        return;
      }

      // Validate file type
      const validTypes = ["image/jpeg", "image/jpg", "image/png"];
      if (!validTypes.includes(file.type)) {
        setError(
          "Invalid file type. Please upload JPG, JPEG, or PNG files only."
        );
        return;
      }

      // Create preview URL
      const imageUrl = URL.createObjectURL(file);
      setPreviewUrl(imageUrl);

      // Call the upload handler
      onImageUpload({
        src: imageUrl,
        width: logoData?.width || (section === "header" ? 200 : 80),
        height: logoData?.height || 80,
      });
    }
  };

  const handleRemoveImage = () => {
    setPreviewUrl(null);
    onImageUpload({
      src: "",
      width: logoData?.width || (section === "header" ? 200 : 80),
      height: logoData?.height || 80,
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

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
                onChange={(e) => onLogoEnableChange(e.target.checked)}
              />
            }
            label={`Enable ${label}`}
          />
        </Grid>
        {isLogoEnabled && (
          <>
            <Grid item xs={12}>
              <Box sx={{ textAlign: "center" }}>
                <Typography variant="body2" color="textSecondary" gutterBottom>
                  Upload Logo Image
                </Typography>

                {previewUrl ? (
                  <Box
                    sx={{
                      position: "relative",
                      display: "inline-block",
                      mt: 2,
                    }}
                  >
                    <Badge
                      overlap="circular"
                      anchorOrigin={{ vertical: "top", horizontal: "right" }}
                      badgeContent={
                        <CancelIcon
                          onClick={handleRemoveImage}
                          sx={{
                            cursor: "pointer",
                            color: theme.palette.primary.main,
                          }}
                        />
                      }
                    >
                      <Avatar
                        variant="rounded"
                        src={previewUrl}
                        sx={{
                          width: 130,
                          height: 130,
                          border: `3px solid ${theme.palette.primary[200]}`,
                        }}
                      />
                    </Badge>
                  </Box>
                ) : (
                  <Box sx={{ mt: 2 }}>
                    <Avatar
                      variant="rounded"
                      sx={{
                        width: 130,
                        height: 130,
                        border: `3px solid ${theme.palette.primary[200]}`,
                        bgcolor: theme.palette.grey[100],
                        margin: "0 auto",
                      }}
                    >
                      <CloudUploadIcon
                        sx={{ fontSize: 40, color: theme.palette.grey[400] }}
                      />
                    </Avatar>
                  </Box>
                )}

                <Box sx={{ mt: 2 }}>
                  <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<CloudUploadIcon />}
                    onClick={handleUploadBtnClick}
                    fullWidth
                  >
                    {previewUrl ? "Change Image" : "Upload Image"}
                  </Button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept=".jpg,.jpeg,.png"
                    style={{ display: "none" }}
                  />
                </Box>

                {error && (
                  <Typography
                    variant="caption"
                    color="error"
                    sx={{ mt: 1, display: "block" }}
                  >
                    {error}
                  </Typography>
                )}

                <Typography
                  variant="caption"
                  color="textSecondary"
                  sx={{ mt: 1, display: "block" }}
                >
                  Maximum file size: {Math.round(IMAGE_SIZE / (1024 * 1024))}MB.
                  Supported formats: JPG, PNG
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Width (px)"
                type="number"
                value={logoData?.width || (section === "header" ? 200 : 80)}
                onChange={(e) =>
                  onDimensionChange(
                    "width",
                    parseInt(e.target.value) ||
                      (section === "header" ? 200 : 80)
                  )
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
                  onDimensionChange("height", parseInt(e.target.value) || 80)
                }
              />
            </Grid>
          </>
        )}
      </Grid>
    </Box>
  );
};

export default ImageReplaceComponent;
