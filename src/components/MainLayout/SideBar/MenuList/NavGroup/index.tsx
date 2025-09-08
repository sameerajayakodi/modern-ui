import PropTypes from "prop-types";

// material-ui
import { Divider, List, Typography, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";

// project imports
import { useSelector } from "react-redux";

import { hasPermission } from "../../../../../utils/utils";
import NavCollapse from "../NavCollapse";
import NavItem from "../NavItem";

// ==============================|| SIDEBAR MENU LIST GROUP ||============================== //

const NavGroup = ({ item, permission }: any) => {
  const theme: any = useTheme();
  const matchUpMd = useMediaQuery(theme.breakpoints.up("md"));
  const drawerOpened = useSelector((state: any) => state.customization.opened);

  // menu list collapse & items
  const items = item.children?.map((menu: any) => {
    switch (menu.type) {
      case "collapse":
        return (
          hasPermission(permission || "", item?.permissionIndex || []) &&
          hasPermission(permission || "", menu?.permissionIndex || []) && (
            <NavCollapse
              key={menu.id}
              menu={menu}
              permission={permission || ""}
              level={1}
            />
          )
        );
      case "item":
        return (
          hasPermission(permission || "", item?.permissionIndex || []) &&
          hasPermission(permission || "", menu?.permissionIndex || []) && (
            <NavItem key={menu.id} item={menu} level={1} />
          )
        );
      default:
        return (
          <Typography key={menu.id} variant="h6" color="error" align="center">
            Menu Items Error
          </Typography>
        );
    }
  });

  return (
    <>
      <List
        subheader={
          item.title && (
            <Typography
              variant="caption"
              sx={{ ...theme.typography.menuCaption }}
              display="block"
              gutterBottom
            >
              {(matchUpMd ? (drawerOpened ? true : false) : true) && item.title}
              {item.caption && (
                <Typography
                  variant="caption"
                  sx={{ ...theme.typography.subMenuCaption }}
                  display="block"
                  gutterBottom
                >
                  {item.caption}
                </Typography>
              )}
            </Typography>
          )
        }
      >
        {items}
      </List>

      {/* group divider */}
      <Divider sx={{ mt: 0.25, mb: 1.25 }} />
    </>
  );
};

NavGroup.propTypes = {
  item: PropTypes.object,
  permission: PropTypes.string,
};

export default NavGroup;
