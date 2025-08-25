import * as Yup from "yup";
import { Form, Formik } from "formik";

import { Button, Grid, Typography, useTheme, Divider, CircularProgress } from "@mui/material";
import { gridSpacing } from "../../../store/constants";

import TextField from "../../../utils/ui-components/FormsUI/TextField";
import CheckBoxGroup from "../../../utils/ui-components/FormsUI/CheckBoxGroup";

import { addNewRole, updateRole } from "../../../assets/api";
import { openSnackBar } from "../../../utils/ui-components/CustomSnackBar";
import { useState } from "react";

export interface RoleInterface {
  role_id: number;
  role: string;
  roleDescription: string;
  permissions: string;
}

function AddOrUpdateRoles({ initialItem, setOpen, fetchData }: { initialItem: RoleInterface; setOpen: (boolean) => void; fetchData: () => void }) {
  const theme: any = useTheme();

  const RW_GROUP = [
    {
      value: 0,
      label: "Read",
    },
    {
      value: 1,
      label: "Write",
    },
  ];

  const RD_GROUP = [
    {
      value: 0,
      label: "Read",
    },
    {
      value: 1,
      label: "Delete",
    },
  ];

  const LOCATION_PERMISSIONS = [
    {
      value: 0,
      label: "Send Location Links",
    }
  ]

  const MSGCONFIG_PERMISSIONS = [
    {
      value: 0,
      label: "Configure Messages",
    }
  ]

  const [confirmButtonPressed, setConfirmButtonPressed] = useState(false);

  const initialPermissions = {
    location: initialItem.permissions[1] === "1" ? [0] : [], // Location Tracker
    msgconfig: initialItem.permissions[2] === "1" ? [0] : [], // Message Configuration
    reports: initialItem.permissions
      .split("")
      .map(Number)
      .slice(3, 5)
      .map((item, index) => (item === 0 ? undefined : item === 1 && index === 0 ? 0 : 1))
      .filter((item) => item !== undefined), // Reporting
    user: initialItem.permissions
      .split("")
      .map(Number)
      .slice(5, 7)
      .map((item, index) => (item === 0 ? undefined : item === 1 && index === 0 ? 0 : 1))
      .filter((item) => item !== undefined), // User Management
    role: initialItem.permissions
      .split("")
      .map(Number)
      .slice(7, 9)
      .map((item, index) => (item === 0 ? undefined : item === 1 && index === 0 ? 0 : 1))
      .filter((item) => item !== undefined), // Role Management
  };

  function autoAccessAssign(updatedValues: (string | number)[]) {
    // auto select read access if write access is selected
    if (updatedValues.includes(1)) {
      updatedValues.push(0);
    }
  }

  const handleSubmit = async (values: any) => {
    setConfirmButtonPressed(true);
    const permissions = [1, 0, 0, 0, 0, 0, 0, 0, 0, 1];

    const location_permissions = values.permissionOptions.location || [];
    const msgconfig_permissions = values.permissionOptions.msgconfig || [];
    const reports_permissions = values.permissionOptions.reports || [];
    const user_permissions = values.permissionOptions.user || [];
    const role_permissions = values.permissionOptions.role || [];

    if (location_permissions.includes(0)) permissions[1] = 1; // Send Location Links
    if (msgconfig_permissions.includes(0)) permissions[2] = 1; // Configure Messages

    if (reports_permissions.length > 0) {
      if (reports_permissions.includes(0)) permissions[3] = 1; // Read
      if (reports_permissions.includes(1)) permissions[4] = 1; // Write
    }

    if (user_permissions.length > 0) {
      if (user_permissions.includes(0)) permissions[5] = 1; // Read
      if (user_permissions.includes(1)) permissions[6] = 1; // Write
    }

    if (role_permissions.length > 0) {
      if (role_permissions.includes(0)) permissions[7] = 1; // Read
      if (role_permissions.includes(1)) permissions[8] = 1; // Write
    }

    const roleData = {
      role: values.role_name,
      roleDescription: values.description,
      permissions: permissions.join(""),
    };

    const updateRoleData = {
      role_id: initialItem.role_id,
      role: values.role_name,
      roleDescription: values.description,
      permissions: permissions.join(""),
    };

    let response;

    try {
      if (initialItem.role_id !== 0) {
        // Update mode
        response = await updateRole(updateRoleData);
      } else if (initialItem.role_id === 0) {
        // Add mode
        response = await addNewRole(roleData);
      }
    } catch (error) {
      openSnackBar(String(error), "error", 3000);
    } finally {
      setConfirmButtonPressed(false);
      fetchData();
      if (response.status === 200 || response.status === 201) {
        openSnackBar(`Role ${initialItem.role_id !== 0 ? "updated" : "added"} successfully`, "success", 3000);
        setOpen(false);
      }
    }
  };

  return (
    <Grid container justifyContent="center" spacing={gridSpacing}>
      <Grid item xs={11}>
        <Formik
          initialValues={{
            role_name: initialItem.role,
            description: initialItem.roleDescription,
            permissionOptions: {
              location: initialPermissions.location, // Location Tracker
              msgconfig: initialPermissions.msgconfig, // Message Configuration
              reports: initialPermissions.reports, // Reporting
              user: initialPermissions.user, // User Management
              role: initialPermissions.role, // Role Management
            }, 
          }}

            validationSchema={Yup.object()
            .shape({
                role_name: Yup.string()
                  .required("Role is required")
                  .test(
                      "no-leading-trailing-spaces",
                      "Role cannot start or end with a space",
                      (value) => value?.trim() === value
                  ),
                description: Yup.string()
                  .required("Role description is required"),
                permissionOptions: Yup.object().shape({
                  location: Yup.array(),
                  msgconfig: Yup.array(),
                  reports: Yup.array(),
                  user: Yup.array(),
                  role: Yup.array(),
                })
                .test(
                  "one-permission-minimum",
                  "At least one permission must be selected",
                  (value) => {
                    const permissions = Object.values(value || {});
                    return permissions.some((perm) => perm.length > 0);
                  }
                )
            })}

          onSubmit={(values) => {
            handleSubmit(values);
          }}
        >
          {({ errors, touched }) => (
            <Form>
              <Grid container columnSpacing={1}>
                <Grid item xl={12} xs={12} md={12}>
                  <TextField required label="Role Name" name="role_name" type="text" />
                </Grid>
                <Grid item xl={12} xs={12} md={6}>
                  <TextField required label="Description" name="description" type="text" />
                </Grid>

                <Grid item xs={12} mt={4}>
                  <Typography variant="subtitle2">User Permissions</Typography>
                  <Divider sx={{ mb: 2 }} />
                </Grid>

                {errors.permissionOptions && touched.permissionOptions && typeof errors.permissionOptions === 'string' && (
                  <Grid item xs={12}>
                    <Typography color="error" variant="body2">
                      {errors.permissionOptions}
                    </Typography>
                  </Grid>
                )}

                <Grid item xs={12}>
                  <Grid container direction="row" columnSpacing={1} alignItems="center">
                    <Grid item xs={4}>
                      <Typography variant="body2">Location Tracking</Typography>
                    </Grid>
                    <Grid item>
                      <CheckBoxGroup name="permissionOptions.location" label="" checkboxGroup={LOCATION_PERMISSIONS} disabled={false} />
                    </Grid>
                  </Grid>
                </Grid>

                <Grid item xs={12}>
                  <Grid container direction="row" columnSpacing={1} alignItems="center">
                    <Grid item xs={4}>
                      <Typography variant="body2">Message Configuration</Typography>
                    </Grid>
                    <Grid item>
                      <CheckBoxGroup name="permissionOptions.msgconfig" label="" checkboxGroup={MSGCONFIG_PERMISSIONS} disabled={false} />
                    </Grid>
                  </Grid>
                </Grid>

                <Grid item xs={12}>
                  <Grid container direction="row" columnSpacing={1} alignItems="center">
                    <Grid item xs={4}>
                      <Typography variant="body2">User Management</Typography>
                    </Grid>
                    <Grid item>
                      <CheckBoxGroup name="permissionOptions.user" label="" checkboxGroup={RW_GROUP} disabled={false} customHandleChange={autoAccessAssign} />
                    </Grid>
                  </Grid>
                </Grid>

                <Grid item xs={12}>
                  <Grid container direction="row" columnSpacing={1} alignItems="center">
                    <Grid item xs={4}>
                      <Typography variant="body2">Role Management</Typography>
                    </Grid>
                    <Grid item>
                      <CheckBoxGroup name="permissionOptions.role" label="" checkboxGroup={RW_GROUP} disabled={false} customHandleChange={autoAccessAssign} />
                    </Grid>
                  </Grid>
                </Grid>

                <Grid item xs={12}>
                  <Grid container direction="row" columnSpacing={1} alignItems="center">
                    <Grid item xs={4}>
                      <Typography variant="body2">Reporting</Typography>
                    </Grid>
                    <Grid item>
                      <CheckBoxGroup name="permissionOptions.reports" label="" checkboxGroup={RD_GROUP} disabled={false} customHandleChange={autoAccessAssign} />
                    </Grid>
                  </Grid>
                </Grid>

                <Grid item xs={12} sx={{ display: "flex", justifyContent: "end" }}>
                  <Button variant="contained" type="submit" sx={{ ...theme.typography.button }} disabled={confirmButtonPressed}
                          startIcon={confirmButtonPressed ? <CircularProgress color="inherit" size={15} /> : null}
                  >
                    Confirm
                  </Button>
                </Grid>
              </Grid>
            </Form>
          )}
        </Formik>
      </Grid>
    </Grid>
  );
}

export default AddOrUpdateRoles;
