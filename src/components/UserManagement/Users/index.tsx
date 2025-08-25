import { useTheme } from "@emotion/react";
import { useMemo, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { gridSpacing } from "../../../store/constants";
import { useDispatch } from "react-redux";
import { SET_BREADCRUMBS, SET_PAGEHEADER } from "../../../redux/actions/actions";

import { Box, Grid, Tooltip, IconButton, LinearProgress, Button, InputAdornment } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { Form, Formik } from "formik";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import SearchIcon from "@mui/icons-material/Search";
import EditIcon from "@mui/icons-material/Edit";
import AddIcon from "@mui/icons-material/Add";

import PageHeaders from "../../../utils/ui-components/PageHeaders";
import EmptyResultDataGrid from "../../../utils/ui-components/EmptyResultDataGrid";
import ViewEditDialog from "../../../utils/ui-components/ViewEditDialog";
import AddOrUpdateUsers from "./AddOrUpdateUsers";
import TextFieldWrapper from "../../../utils/ui-components/FormsUI/TextField";
import MultipleSelectCheckmarksWrapper from "../../../utils/ui-components/FormsUI/MultipleSelectCheckmarks";
import Loader from "../../../utils/ui-components/Loader";

import { deleteUser, getAllUsers, getRoles, getUserById } from "../../../assets/api";
import { openSnackBar } from "../../../utils/ui-components/CustomSnackBar";
import { usePermissionContext } from "../../../App";
import {
  closeConfirmDialog,
  disableBtnConfirmDialog,
  openConfirmDialog,
} from "../../../utils/ui-components/pop-ups/ConfirmDialog";

export interface UserInterface {
  id: number;
  fname: string;
  lname: string;
  userName: string;
  email: string;
  mobile: string;
  password: string;
  confirmPassword: string;
  role: number | string;
  address: string;
}

const INITIAL_STATE: UserInterface = {
  id: 0,
  fname: "",
  lname: "",
  userName: "",
  email: "",
  mobile: "",
  password: "",
  confirmPassword: "",
  role: "",
  address: "",
};

function Users() {
  const [initialState, setInitialState] = useState<UserInterface>(INITIAL_STATE);

  const theme: any = useTheme();
  const dispatch = useDispatch();
  const { state } = useLocation();

  const { permission } = usePermissionContext();
  const hasWriteAccess = permission[6] === "1";
  const hasReadAccess = permission[5] === "1";
  const hasReadAccessRoles = permission[7] === "1"; // read access for roles

  const [open, setOpen] = useState(false); // Dialog state for Add or Update User
  const [isdeleting, setIsDeleting] = useState(false); // State to track if a user is being deleted

  const [paginationModel, setPaginationModel] = useState(
    state?.paginationModel || {
      page: 0,
      pageSize: 10,
    }
  );

  const [dialogTitle, setDialogTitle] = useState<string>("");

  const [isloading, setIsLoading] = useState(false); // loading state of grid
  const [isloadingRoles, setIsLoadingRoles] = useState(false); // loading state for roles
  const [listUsers, setListUsers] = useState<any[]>([]); // list of users
  const [count, setCount] = useState(0); // row count for DataGrid
  const [roles, setRoles] = useState<any[]>([]); // list of roles

  const [filterParams, setFilterParams] = useState({
    search: "",
    role_names: [],
  });

  useEffect(() => {
    window.scrollTo(0, 0); // Scroll to top when component mounts
    const fetchRoles = async () => {
      setIsLoadingRoles(true);
      try {
        const response = await getRoles();
        const list = response.data.data.roles || [];
        const ROLES = list.map((role: any) => ({
          value: role.id,
          label: role.role,
        }));
        setRoles(ROLES);
      } catch (error) {
        console.error("Error fetching roles: ", error);
        openSnackBar("Something went wrong. Please refresh page", "error", 3000);
      } finally {
        setIsLoadingRoles(false);
      }
    };
    if (hasReadAccessRoles) {
      fetchRoles();
    }
  }, []);

  const fetchUsers = async () => {
    const formData = {
      ...filterParams,
      page: paginationModel.page + 1, // DataGrid uses 0-based, backend uses 1-based
      limit: paginationModel.pageSize,
    };
    setIsLoading(true);
    try {
      const response = await getAllUsers(formData);
      const list = response.data.data.accounts;
      const pagination = response.data.data.pagination;
      setCount(pagination.total_items);
      setListUsers(list);
    } catch (error) {
      console.error("Error fetching users ", error);
      openSnackBar("Something went wrong. Please refresh page", "error", 3000);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!hasReadAccess) {
      // Only fetch users if the user has read access
      openSnackBar("You have no access to read User data", "info", 2000);
      return;
    }
    fetchUsers();
  }, [paginationModel, filterParams]);

  useEffect(() => {
    window.scrollTo(0, 0); // Scroll to top when component mounts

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
          name: `Users`,
          path: null,
          bold: false,
          state: null,
        },
      ],
    });

    dispatch({
      type: SET_PAGEHEADER,
      payload: "Users",
    });
  }, []);

  const columns = useMemo(
    () => [
      { field: "id", headerName: "User ID", flex: 1 },
      {
        field: "name",
        headerName: "Name",
        flex: 1,
        renderCell: (params) => {
          return `${params.row.fname} ${params.row.lname}`;
        },
      },
      { field: "username", headerName: "Username", flex: 1 },
      { field: "role_name", headerName: "Role", flex: 1 },
      ...(hasWriteAccess
        ? [
            {
              field: "edit",
              headerName: "",
              width: 80,
              flex: 0.5,
              renderCell: (params: any) => {
                // rendering custom cell for edit and delete buttons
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
                          handleEditButtonClick(params?.row.username || "", params?.row);
                        }}
                        disabled={!hasWriteAccess} // Disable if no write access
                      >
                        <EditIcon fontSize="inherit" color="primary" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="delete">
                      <IconButton
                        aria-label="delete"
                        color="primary"
                        onClick={() => handleConfirm(params?.row.id || 0)}
                        disabled={!hasWriteAccess} // Disable if no write access
                      >
                        <DeleteForeverIcon fontSize="inherit" color="error" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                );
              },
            },
          ]
        : []),
    ],
    [initialState, roles]
  );

  const dialog = useMemo(
    () =>
      ViewEditDialog(AddOrUpdateUsers)({
        initialData: { roles: roles },
        initialItem: initialState,
        open: open,
        setOpen: setOpen,
        theme: theme,
        dialogTitle: dialogTitle,
        fetchData: fetchUsers,
      }),
    [open, roles]
  );

  const handleEditButtonClick = async (username: string, user: any) => {
    const response = await updateSelectedUser(user);
    if (response) {
      handleSetOpen(`Update User ${username}`, response);
    }
  };

  const updateSelectedUser = async (data: any) => {
    try {
      // const response = await getUserById(id);
      // console.log(response.data.data);
      // const data = response.data.data;
      // const [fname, lname] = data.name.split(" ");
      const fname = data.fname;
      const lname = data.lname;
      const user: UserInterface = {
        id: data.id,
        fname: fname || "",
        lname: lname || "",
        userName: data.username || "",
        email: data.email || "",
        mobile: data.mobile || "",
        address: data.address || "",
        password: "",
        confirmPassword: "",
        role: roles.find((role) => role.value === data.role_id)?.value || "",
      };
      setInitialState(user);
      return user;
    } catch (error) {
      openSnackBar("Failed to fetch user details", "error", 3000);
    }
  };

  const handleSetOpen = (title: string, state: UserInterface) => {
    setInitialState(state);
    setDialogTitle(title);
    setOpen(true);
  };

  const handleDelete = async (id: number) => {
    disableBtnConfirmDialog(true);
    try {
      const response = await deleteUser(id);
      if (response.data.sucCode === 200) {
        openSnackBar("User deleted successfully", "success", 3000);
        // Optional, refresh the user list after deletion
        fetchUsers();
      } else {
        openSnackBar("Failed to delete user", "error", 3000);
      }
    } catch (error) {
      openSnackBar("Error deleting user", "error", 3000);
    } finally {
      disableBtnConfirmDialog(false);
      fetchUsers();
      closeConfirmDialog();
    }
  };

  const handleConfirm = (id: number) => {
    openConfirmDialog(
      "Delete User",
      "Are you sure you want to delete this user? This action cannot be undone.",
      id,
      handleDelete
    );
  };

  return (
    <Grid container rowSpacing={gridSpacing} columnSpacing={2} justifyContent={"center"}>
      <Grid item xs={12}>
        <Grid container columnSpacing={2}>
          <Grid item>
            <Formik
              initialValues={{
                search: "",
                roles: [],
              }}
              onSubmit={(values: any) => {
                setFilterParams({
                  search: values.search,
                  role_names: values.roles.map((item) => item.value),
                });
                // setFilterParams({
                //   search: values.search,
                //   role_ids: values.roles.map((role: any) => role.value),
                // });
              }}
            >
              {() => (
                <Form>
                  <Grid container columnSpacing={2}>
                    {hasReadAccessRoles && (
                      <Grid item>
                        <MultipleSelectCheckmarksWrapper
                          name="roles"
                          label="Roles"
                          sx={{ minWidth: 150 }}
                          options={roles}
                        />
                      </Grid>
                    )}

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
                  handleSetOpen("Add New User", INITIAL_STATE); // Open dialog for adding new user
                }}
                disabled={!hasWriteAccess} // Disable if no write access
              >
                <AddIcon sx={{ mr: 1 }} />
                New User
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
            rows={listUsers}
            rowCount={count}
            style={{ overflow: "auto" }}
            loading={isloading && isloadingRoles}
            slots={{
              noRowsOverlay: EmptyResultDataGrid,
              loadingOverlay: () => <LinearProgress />,
            }}
            pagination
            paginationMode="server"
            pageSizeOptions={[10, 25, 50]}
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
          />
        </Box>
      </Grid>
      {open && hasWriteAccess && dialog}
    </Grid>
  );
}

export default Users;
