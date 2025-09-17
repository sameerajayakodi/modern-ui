import { useTheme } from "@emotion/react";
import { useMemo, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { gridSpacing } from "../../../store/constants";
import { useDispatch } from "react-redux";
import { SET_BREADCRUMBS, SET_PAGEHEADER } from "../../../redux/actions/actions";

import { Box, Grid, Tooltip, IconButton, LinearProgress, Button, InputAdornment } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { Form, Formik } from "formik";
import KeyIcon from "@mui/icons-material/Key";
import EditIcon from "@mui/icons-material/Edit";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";

import PageHeaders from "../../../utils/ui-components/PageHeaders";
import EmptyResultDataGrid from "../../../utils/ui-components/EmptyResultDataGrid";
import ViewEditDialog from "../../../utils/ui-components/ViewEditDialog";
// import MultipleSelectCheckmarksWrapper from "../../../utils/ui-components/FormsUI/MultipleSelectCheckmarks";
import TextFieldWrapper from "../../../utils/ui-components/FormsUI/TextField";

import AddOrUpdateRoles, { RoleInterface } from "./AddOrUpdateRoles";
import { getRoles, getRolesPaginated } from "../../../assets/api";
import { openSnackBar } from "../../../utils/ui-components/CustomSnackBar";
import { usePermissionContext } from "../../../App";
import { maxHeaderSize } from "http";

const INITIAL_STATE: RoleInterface = {
  role_id: 0,
  role: "",
  roleDescription: "",
  permissions: "",
};

function Roles() {
  const theme: any = useTheme();
  const dispatch = useDispatch();
  const { state } = useLocation();

  const { permission } = usePermissionContext();
  const hasWriteAccess = permission[8] === "1";
  const hasReadAccess = permission[7] === "1";

  const [open, setOpen] = useState(false); // Dialog state for Add or Update Role

  const [paginationModel, setPaginationModel] = useState(
    state?.paginationModel || {
      page: 0,
      pageSize: 5,
    }
  );
  const [dialogTitle, setDialogTitle] = useState<string>("");

  const [isloading, setIsLoading] = useState(false); // loading state of grid
  const [listRoles, setListRoles] = useState<any[]>([]); // list of roles
  const [count, setCount] = useState(0); // row count for DataGrid
  const [selectedRole, setSelectedRole] = useState<RoleInterface>(INITIAL_STATE);

  const [filterParams, setFilterParams] = useState({
    search: "",
  });

  const fetchData = async () => {
    setIsLoading(true);

    const formData = {
      ...filterParams,
      page: paginationModel.page + 1, // DataGrid uses 0-based index for pages
      limit: paginationModel.pageSize, // Page size from DataGrid
    };

    try {
      const response = await getRoles(formData);
      const list = response.data?.data?.roles || [];
      const pagination = response.data?.data?.pagination;
      setCount(pagination?.total_count);
      setListRoles(list);
    } catch (error) {
      openSnackBar(String(error), "error", 3000);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!hasReadAccess) {
      // Only fetch roles if the user has read access
      openSnackBar("You have no access to read Role data", "info", 2000);
      return;
    }
    fetchData();
  }, [filterParams, paginationModel]);

  useEffect(() => {
    window.scrollTo(0, 0); // Scroll to top when component mounts

    dispatch({
      type: SET_PAGEHEADER,
      payload: "Roles",
    });

    dispatch({
      type: SET_BREADCRUMBS,
      payload: [
        {
          name: "Home",
          path: "/",
          bold: true,
          state: null,
        },
        {
          name: `User Management`,
          path: null,
          bold: false,
          state: null,
        },
        {
          name: `Roles`,
          path: null,
          bold: false,
          state: null,
        },
      ],
    });
  }, []);

  const columns = useMemo(
    () => [
      { field: "_id", headerName: "ID", flex: 1, width: 150 },
      { field: "role_name", headerName: "Name", flex: 1.5, width: 300 },
      { field: "description", headerName: "Description", flex: 3 },
      ...(hasWriteAccess
        ? [
            {
              field: "edit",
              headerName: "",
              flex: 1,
              maxWidth: 80,
              renderCell: (params: any) => {
                // rendering custom cell for edit button
                return (
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Tooltip title="update">
                      <IconButton
                        aria-label="update"
                        color="primary"
                        onClick={() => {
                          const role: RoleInterface = {
                            role_id: params.row._id,
                            role: params.row.role_name,
                            roleDescription: params.row?.description,
                            permissions: params.row.feature_grant,
                          };
                          handleSetOpen(`Update Role : ${role.role}`, role);
                        }}
                        disabled={!hasWriteAccess} // Disable if no write access
                      >
                        <EditIcon fontSize="inherit" color="primary" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                );
              },
            },
          ]
        : []),
    ],
    []
  );

  const dialog = useMemo(
    () =>
      ViewEditDialog(AddOrUpdateRoles)({
        initialItem: selectedRole,
        open: open,
        setOpen: setOpen,
        theme: theme,
        dialogTitle: dialogTitle,
        fetchData: fetchData,
      }),
    [open, selectedRole]
  );

  const handleSetOpen = (title: string, state: RoleInterface) => {
    setSelectedRole(state);
    setDialogTitle(title);
    setOpen(true);
  };

  return (
    <Grid container rowSpacing={gridSpacing} columnSpacing={1} justifyContent={"center"}>
      <Grid item xs={12}>
        <Grid container columnSpacing={2}>
          <Grid item>
            <Formik
              initialValues={{
                search: "",
                roles: [],
              }}
              onSubmit={(values) => {
                setFilterParams({
                  search: values.search.trim(),
                });
              }}
            >
              {() => (
                <Form>
                  <Grid container columnSpacing={2}>
                    <Grid item>
                      <TextFieldWrapper
                        label="Search"
                        placeholder="Search.."
                        name="search"
                        sx={{ width: 200 }}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="start">
                              <SearchIcon />
                            </InputAdornment>
                          ),
                        }}
                        size={"small"}
                      />
                    </Grid>
                    <Grid item>
                      <Button variant="contained" type="submit" sx={{ ...theme.typography.button }}>
                        Search
                      </Button>
                    </Grid>
                  </Grid>
                  {/* </Box> */}
                </Form>
              )}
            </Formik>
          </Grid>

          {hasWriteAccess && (
            <Grid item>
              <Button
                type="button"
                variant="contained"
                sx={{ ...theme.typography.button, maxHeight: 32.5, marginBottom: 1 }}
                onClick={() => {
                  handleSetOpen("Add New Role", INITIAL_STATE); // Open dialog for adding new role
                }}
                disabled={!hasWriteAccess} // Disable if no write access
              >
                <AddIcon sx={{ mr: 1 }} />
                New Role
              </Button>
            </Grid>
          )}
        </Grid>
      </Grid>

      <Grid item xs={12} justifyContent={"center"}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
          }}
        >
          <DataGrid
            columns={columns}
            rows={listRoles}
            rowCount={count}
            getRowId={(row) => row._id}
            style={{ overflow: "auto" }}
            loading={isloading}
            slots={{
              noRowsOverlay: EmptyResultDataGrid,
              loadingOverlay: () => <LinearProgress />,
            }}
            pagination
            paginationMode="server"
            pageSizeOptions={[10, 25, 50]}
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}

            //disable pagination ----->
            // hideFooterPagination={false}
            // hideFooter={false}
          />
        </Box>
      </Grid>
      {open && hasWriteAccess && dialog}
    </Grid>
  );
}

export default Roles;
