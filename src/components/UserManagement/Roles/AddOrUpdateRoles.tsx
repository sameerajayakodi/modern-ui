import * as Yup from "yup";
import { Form, Formik } from "formik";

import { Button, Grid, Typography, useTheme, Divider, CircularProgress } from "@mui/material";
import { gridSpacing } from "../../../store/constants";

import TextField from "../../../utils/ui-components/FormsUI/TextField";
import CheckBoxGroup from "../../../utils/ui-components/FormsUI/CheckBoxGroup";

import { addNewRole, createRole, updateRole } from "../../../assets/api";
import { openSnackBar } from "../../../utils/ui-components/CustomSnackBar";
import { useState } from "react";
import { PERMISSIONS } from "../../../assets/api/types";
import { reverse } from "dns";
import { usePermissionContext } from "../../../App";

export interface RoleInterface {
  role_id: number;
  role: string;
  roleDescription: string;
  permissions: string;
}

function AddOrUpdateRoles({
  initialItem,
  setOpen,
  fetchData,
}: {
  initialItem: RoleInterface;
  setOpen: (boolean) => void;
  fetchData: () => void;
}) {
  const theme: any = useTheme();

  const { permission } = usePermissionContext();
  const IS_SUPER_ADMIN = permission[PERMISSIONS.IS_SUPER_ADMIN] === "1";

  const RW_GROUP = [
    {
      value: 0,
      label: "Read",
    },
    {
      value: 1,
      label: "Modify",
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

  const SPECIAL_PERMISSIONS = [
    {
      value: 0,
      label: "Set as Primary Role",
    },
  ];

  const [confirmButtonPressed, setConfirmButtonPressed] = useState(false);

  // const initialPermissions = {
  //   location: initialItem.permissions[1] === "1" ? [0] : [], // Location Tracker
  //   msgconfig: initialItem.permissions[2] === "1" ? [0] : [], // Message Configuration
  //   reports: initialItem.permissions
  //     .split("")
  //     .map(Number)
  //     .slice(3, 5)
  //     .map((item, index) => (item === 0 ? undefined : item === 1 && index === 0 ? 0 : 1))
  //     .filter((item) => item !== undefined), // Reporting
  //   user: initialItem.permissions
  //     .split("")
  //     .map(Number)
  //     .slice(5, 7)
  //     .map((item, index) => (item === 0 ? undefined : item === 1 && index === 0 ? 0 : 1))
  //     .filter((item) => item !== undefined), // User Management
  //   role: initialItem.permissions
  //     .split("")
  //     .map(Number)
  //     .slice(7, 9)
  //     .map((item, index) => (item === 0 ? undefined : item === 1 && index === 0 ? 0 : 1))
  //     .filter((item) => item !== undefined), // Role Management
  // };

  function generatePermissionArrayForCheckboxGroup(arraySplit: Number[]): Number[] {
    const result: Number[] = [];
    for (let i = 0; i < arraySplit.length; i++) {
      if (arraySplit[i] === 1) {
        result.push(i);
      }
    }
    return result;
  }

  function reverseGeneratePermissionStringFromCheckboxGroup(array: number[], totalLength: number): string {
    const result: number[] = Array(totalLength).fill(0);
    array.forEach((value) => {
      result[value] = 1;
    });
    return result.join("");
  }

  function mergePermissionStrings(permissions: string[], finalStringSize: number): string {
    let result: string = "10"; // first character is always '1', and second character is SUPER_ADMIN
    permissions.forEach((perm) => {
      result += perm;
    });
    result = result.padEnd(finalStringSize - 1, "0");
    result += "1"; // last character is always '1'
    return result;
  }

  function autoAccessAssign(updatedValues: (string | number)[]) {
    // auto select read access if write access is selected
    if (updatedValues.includes(1)) {
      updatedValues.push(0);
    }
  }

  const handleSubmit = async (values: any) => {
    setConfirmButtonPressed(true);

    // const permissions = [1, 0, 0, 0, 0, 0, 0, 0, 0, 1];
    // const location_permissions = values.permissionOptions.location || [];
    // const msgconfig_permissions = values.permissionOptions.msgconfig || [];
    // const reports_permissions = values.permissionOptions.reports || [];
    // const user_permissions = values.permissionOptions.user || [];
    // const role_permissions = values.permissionOptions.role || [];

    // if (location_permissions.includes(0)) permissions[1] = 1; // Send Location Links
    // if (msgconfig_permissions.includes(0)) permissions[2] = 1; // Configure Messages

    // if (reports_permissions.length > 0) {
    //   if (reports_permissions.includes(0)) permissions[3] = 1; // Read
    //   if (reports_permissions.includes(1)) permissions[4] = 1; // Write
    // }

    // if (user_permissions.length > 0) {
    //   if (user_permissions.includes(0)) permissions[5] = 1; // Read
    //   if (user_permissions.includes(1)) permissions[6] = 1; // Write
    // }

    // if (role_permissions.length > 0) {
    //   if (role_permissions.includes(0)) permissions[7] = 1; // Read
    //   if (role_permissions.includes(1)) permissions[8] = 1; // Write
    // }

    const permissions = mergePermissionStrings(
      [
        reverseGeneratePermissionStringFromCheckboxGroup(values.permissionOptions.special, 1),
        reverseGeneratePermissionStringFromCheckboxGroup(values.permissionOptions.user, 2),
        reverseGeneratePermissionStringFromCheckboxGroup(values.permissionOptions.role, 2),
        reverseGeneratePermissionStringFromCheckboxGroup(values.permissionOptions.template, 2),
        reverseGeneratePermissionStringFromCheckboxGroup(values.permissionOptions.questionnaire, 2),
      ],
      20
    );

    const roleData = {
      role_name: values.role_name,
      description: values.description,
      feature_grant: permissions,
    };

    const updateRoleData = {
      role_id: initialItem.role_id,
      role_name: values.role_name,
      description: values.description,
      feature_grant: permissions,
    };

    let response;

    try {
      if (initialItem.role_id !== 0) {
        // Update mode
        response = await updateRole(updateRoleData);
      } else if (initialItem.role_id === 0) {
        // Add mode
        response = await createRole(roleData);
      }

      if (response.status === 200 || response.status === 201) {
        openSnackBar(`Role ${initialItem.role_id !== 0 ? "updated" : "added"} successfully`, "success", 3000);
        setOpen(false);
      }
    } catch (error) {
      openSnackBar(String(error), "error", 3000);
    } finally {
      setConfirmButtonPressed(false);
      fetchData();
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
              special: generatePermissionArrayForCheckboxGroup([
                Number(initialItem.permissions[PERMISSIONS.IS_PRIMARY_ROLE]),
              ]), // Special Permissions
              user: generatePermissionArrayForCheckboxGroup([
                Number(initialItem.permissions[PERMISSIONS.USERS_FETCH]),
                Number(initialItem.permissions[PERMISSIONS.USERS_MODIFY]),
              ]), // User Management
              role: generatePermissionArrayForCheckboxGroup([
                Number(initialItem.permissions[PERMISSIONS.ROLES_FETCH]),
                Number(initialItem.permissions[PERMISSIONS.ROLES_MODIFY]),
              ]), // Role Management
              template: generatePermissionArrayForCheckboxGroup([
                Number(initialItem.permissions[PERMISSIONS.TEMPLATE_FETCH]),
                Number(initialItem.permissions[PERMISSIONS.TEMPLATE_MODIFY]),
              ]), // Template Management
              questionnaire: generatePermissionArrayForCheckboxGroup([
                Number(initialItem.permissions[PERMISSIONS.QUESTIONNAIRE_FETCH]),
                Number(initialItem.permissions[PERMISSIONS.QUESTIONNAIRE_MODIFY]),
              ]), // Questionnaires
            },
          }}
          validationSchema={Yup.object().shape({
            role_name: Yup.string()
              .required("Role is required")
              .test(
                "no-leading-trailing-spaces",
                "Role cannot start or end with a space",
                (value) => value?.trim() === value
              ),
            description: Yup.string().max(200, "Description must be at most 200 characters long"),
            permissionOptions: Yup.object()
              .shape({
                special: Yup.array(),
                user: Yup.array(),
                role: Yup.array(),
                template: Yup.array(),
                questionnaire: Yup.array(),
              })
              .test("one-permission-minimum", "At least one permission must be selected", (value) => {
                const { special, ...wanted_values } = value || {}; // special permissions don't count in this case
                const permissions = Object.values(wanted_values || {});
                return permissions.some((perm) => perm.length > 0);
              }),
          })}
          onSubmit={(values) => {
            handleSubmit(values);
          }}
        >
          {({ errors, touched }) => (
            <Form>
              <Grid container columnSpacing={1}>
                <Grid item xl={12} xs={12} md={12}>
                  <TextField label="Role Name" name="role_name" type="text" />
                </Grid>
                <Grid item xl={12} xs={12} md={6}>
                  <TextField label="Description" name="description" type="text" />
                </Grid>

                <Grid item xs={12} mt={4}>
                  <Typography variant="subtitle2">User Permissions</Typography>
                  <Divider sx={{ mb: 2 }} />
                </Grid>

                {errors.permissionOptions &&
                  touched.permissionOptions &&
                  typeof errors.permissionOptions === "string" && (
                    <Grid item xs={12}>
                      <Typography color="error" variant="body2">
                        {errors.permissionOptions}
                      </Typography>
                    </Grid>
                  )}

                <Grid item xs={12}>
                  <Grid container direction="row" columnSpacing={1} alignItems="center">
                    <Grid item xs={4}>
                      <Typography variant="body2">Special Permissions</Typography>
                    </Grid>
                    <Grid item>
                      <CheckBoxGroup
                        name="permissionOptions.special"
                        label=""
                        checkboxGroup={SPECIAL_PERMISSIONS}
                        disabled={!IS_SUPER_ADMIN}
                      />
                    </Grid>
                  </Grid>
                </Grid>

                <Grid item xs={12}>
                  <Grid container direction="row" columnSpacing={1} alignItems="center">
                    <Grid item xs={4}>
                      <Typography variant="body2">User Management</Typography>
                    </Grid>
                    <Grid item>
                      <CheckBoxGroup
                        name="permissionOptions.user"
                        label=""
                        checkboxGroup={RW_GROUP}
                        disabled={false}
                        customHandleChange={autoAccessAssign}
                      />
                    </Grid>
                  </Grid>
                </Grid>

                <Grid item xs={12}>
                  <Grid container direction="row" columnSpacing={1} alignItems="center">
                    <Grid item xs={4}>
                      <Typography variant="body2">Role Management</Typography>
                    </Grid>
                    <Grid item>
                      <CheckBoxGroup
                        name="permissionOptions.role"
                        label=""
                        checkboxGroup={RW_GROUP}
                        disabled={false}
                        customHandleChange={autoAccessAssign}
                      />
                    </Grid>
                  </Grid>
                </Grid>

                <Grid item xs={12}>
                  <Grid container direction="row" columnSpacing={1} alignItems="center">
                    <Grid item xs={4}>
                      <Typography variant="body2">Template Management</Typography>
                    </Grid>
                    <Grid item>
                      <CheckBoxGroup
                        name="permissionOptions.template"
                        label=""
                        checkboxGroup={RW_GROUP}
                        disabled={false}
                        customHandleChange={autoAccessAssign}
                      />
                    </Grid>
                  </Grid>
                </Grid>

                <Grid item xs={12}>
                  <Grid container direction="row" columnSpacing={1} alignItems="center">
                    <Grid item xs={4}>
                      <Typography variant="body2">Questionnaires</Typography>
                    </Grid>
                    <Grid item>
                      <CheckBoxGroup
                        name="permissionOptions.questionnaire"
                        label=""
                        checkboxGroup={RW_GROUP}
                        disabled={false}
                        customHandleChange={autoAccessAssign}
                      />
                    </Grid>
                  </Grid>
                </Grid>

                <Grid item xs={12} sx={{ display: "flex", justifyContent: "end" }}>
                  <Button
                    variant="contained"
                    type="submit"
                    sx={{ ...theme.typography.button }}
                    disabled={confirmButtonPressed}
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
