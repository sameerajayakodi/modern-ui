import { Link } from "react-router-dom";

// material-ui
import { Box, ButtonBase } from "@mui/material";
import site_logo_light from "../../../assets/images/zm_light_logo.png";
import site_logo_dark from "../../../assets/images/zm_dark_logo.png";

// ==============================|| MAIN LOGO ||============================== //

const LogoSection = ({ theme }: any) => (
  <ButtonBase disableRipple component={Link} to="/">
    <Box component="img" alt="" src={theme.palette.mode === "light" ? site_logo_light : site_logo_dark} sx={{ height: 25, mt: "5px" }} />
  </ButtonBase>
);

export default LogoSection;
