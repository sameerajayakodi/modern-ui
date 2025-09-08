// material-ui
import { Typography } from "@mui/material";

// project imports
import { usePermissionContext } from "../../../../App";

import { hasPermission } from "../../../../utils/utils";
import menuItem from "../../menu-items/index";
import NavGroup from "./NavGroup";

const MenuList = () => {
  const { permission } = usePermissionContext();

  const navItems = menuItem.items.map((item: any) => {
    switch (item.type) {
      case "group":
        return (
          hasPermission(permission || "", item?.permissionIndex || []) && (
            <NavGroup key={item.id} item={item} permission={permission || ""} />
          )
        );
      default:
        return (
          <Typography key={item.id} variant="h6" color="error" align="center">
            Menu Items Error
          </Typography>
        );
    }
  });

  return <>{navItems}</>;
};

export default MenuList;
