import { Link } from "react-router-dom";

// material-ui
import { ButtonBase, Typography } from "@mui/material";

// ==============================|| MAIN LOGO ||============================== //

const LogoSection = ({ theme }: any) => (
  <ButtonBase disableRipple component={Link} to="/">
    {/* <Box
      component="img"
      alt=""
      src={theme.palette.mode === "light" ? site_logo_light : site_logo_dark}
      sx={{ height: 150, mt: "5px" }}
    /> */}
    <Typography
      variant="h4"
      sx={{
        fontSize: "1.8rem",
        textDecoration: "none",
        display: "flex",
        alignItems: "baseline",
        gap: 0,
      }}
    >
      <span style={{ fontWeight: "bold", color: "#8a38f5" }}>Ad</span>
      <span style={{ fontWeight: "300", color: "#4CAF50" }}>Gree</span>
    </Typography>
  </ButtonBase>
);

export default LogoSection;
