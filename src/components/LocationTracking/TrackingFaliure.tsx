import React from "react";
import { Box, Container, Typography } from "@mui/material";
import error_404 from "../../assets/images/404-error.png";

const LocationTrackingFailure = () => {
  return (
    <Box
      component="main"
      sx={{
        alignItems: "center",
        display: "flex",
        flexGrow: 1,
        minHeight: "100%",
      }}
    >
      <Container maxWidth="md">
        <Box
          sx={{
            alignItems: "center",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box sx={{ textAlign: "center" }}>
            <img
              alt="Under development"
              src={error_404}
              style={{
                marginTop: 50,
                display: "inline-block",
                maxWidth: "80%",
                width: 450,
              }}
            />
          </Box>
          <Typography align="center" color="primary" variant="h1">
            404: Can't open this link
          </Typography>
          <Typography align="center" color="secondary" variant="subtitle2">
            This link is not available or already expried. Please try again with valid link.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default LocationTrackingFailure;
