// material-ui
import { Typography } from "@mui/material";

// project imports
import NavGroup from "./NavGroup";
import menuItem from "../../menu-items/index";
import { usePermissionContext } from "../../../../App";

// ==============================|| SIDEBAR MENU LIST ||============================== //
export function hasPermission(permissions, indexes) {
  return indexes.some((index) => permissions[index] === "1");
}
const MenuList = () => {
  const { permission } = usePermissionContext();

  const navItems = menuItem.items.map((item: any) => {
    switch (item.type) {
      case "group":
        return hasPermission(permission || "", item?.permissionIndex || []) && <NavGroup key={item.id} item={item} permission={permission || ""} />;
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
