import { Box, Button, Grid, Grow, IconButton, InputAdornment, LinearProgress, Tooltip, Typography, useMediaQuery, useTheme } from "@mui/material";
import { gridSpacing } from "../../../store/constants";
import PageHeaders from "../../../utils/ui-components/PageHeaders";
import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";
import { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { SET_BREADCRUMBS } from "../../../redux/actions/actions";
import { Form, Formik } from "formik";
import { applyGlobalValidations } from "../../../utils/utils";
import * as Yup from "yup";
import TextField from "../../../utils/ui-components/FormsUI/TextField";
import SearchIcon from "@mui/icons-material/Search";
import { isMobile } from "react-device-detect";
import AddIcon from "@mui/icons-material/Add";
import { DataGrid } from "@mui/x-data-grid";
import EmptyResultDataGrid from "../../../utils/ui-components/EmptyResultDataGrid";
import MainCard from "../../../utils/ui-components/MainCard";
import ViewEditDialog from "../../../utils/ui-components/ViewEditDialog";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { useQuery } from "@tanstack/react-query";
import { getProfileList } from "../../../assets/api";
import { ProfileInterface } from "../types";
import dayjs from "dayjs";
import AddOrUpdateProfile from "./AddOrUpdateProfile";
import ViewProfile from "./ViewUserProfile";

const INITIAL_FORM_STATE: ProfileInterface = {
  id: 0,
  description: "",
  name: "",
  permission: [],
};

const UserProfileManagement = (props: { access: string; role: number }) => {
  const dispatch = useDispatch();
  const theme: any = useTheme();
  const matchDownSM = useMediaQuery(theme.breakpoints.down("md"));
  const [open, setOpen] = useState(false);
  const [openView, setOpenView] = useState(false);
  const [dialogTitle, setDialogTitle] = useState("");
  const [initialItem, setInitialItem] = useState(INITIAL_FORM_STATE);
  const [search, setSearch] = useState<{ searchText: string }>({
    searchText: "",
  });
  const [count, setCount] = useState(0);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    window.history.replaceState({}, "");

    dispatch({
      type: SET_BREADCRUMBS,
      payload: [
        { name: "Home", path: "/Dashboard", bold: true, state: null },
        {
          name: "User Profiles",
          path: null,
          bold: false,
          state: null,
        },
      ],
    });
  }, []);

  const listProfile = useQuery({
    queryKey: ["profilelist", search, paginationModel],
    queryFn: () => getProfileList(search, paginationModel),
    enabled: true,
    select: (res) => res.data,
    // placeholderData: false,
    // staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (listProfile?.data?.count && listProfile.data?.count !== count) {
      setCount(listProfile.data?.count);
    }
  }, [listProfile.data?.count]);

  const dialog = useMemo(
    () =>
      ViewEditDialog(AddOrUpdateProfile)({
        open: open,
        setOpen: setOpen,
        dialogTitle: dialogTitle,
        initialItem: initialItem,
        fetchData: () => listProfile.refetch(),
        theme: theme,
        maxWidth: "sm",
        initialData: {},
      }),
    [open]
  );

  const dialogView = useMemo(
    () =>
      ViewEditDialog(ViewProfile)({
        open: openView,
        setOpen: setOpenView,
        dialogTitle: dialogTitle,
        initialItem: initialItem,
        fetchData: () => listProfile.refetch(),
        theme: theme,
        maxWidth: "sm",
        initialData: {},
      }),
    [openView]
  );

  const handleOpenUpdateDialog = (profile: ProfileInterface, title: string) => {
    setInitialItem(profile);
    setDialogTitle(title);
    setOpen(true);
    setOpenView(false);
  };
  const handleOpenViewDialog = (profile: ProfileInterface, title: string) => {
    setInitialItem(profile);
    setDialogTitle(title);
    setOpen(false);
    setOpenView(true);
  };

  const columns = [
    {
      field: "action",
      headerName: "",
      minWidth: props.access[1] === "1" && props.access[2] === "1" ? 80 : 50,
      maxWidth: props.access[1] === "1" && props.access[2] === "1" ? 80 : 50,
      headerClassName: "stickyActionHeader",
      cellClassName: "stickyColumn",
      renderCell: (params) => {
        return (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {props.access[1] === "1" && (
              <Tooltip title="view">
                <IconButton
                  aria-label="view"
                  color="primary"
                  onClick={() => {
                    handleOpenViewDialog(
                      {
                        id: 0,
                        description: "view",
                        name: "view",
                        permission: [],
                      },
                      `View profile : ${params.row.name}`
                    );
                  }}
                >
                  <VisibilityIcon fontSize="inherit" color="primary" />
                </IconButton>
              </Tooltip>
            )}
            {props.access[2] === "1" && (
              <Tooltip title="update">
                <IconButton
                  aria-label="view"
                  color="primary"
                  onClick={() => {
                    handleOpenUpdateDialog(
                      {
                        id: 0,
                        description: "",
                        name: "",
                        permission: [],
                      },
                      `Update profile : ${params.row.name}`
                    );
                  }}
                >
                  <EditIcon fontSize="inherit" color="primary" />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        );
      },
    },
    {
      field: "id",
      headerName: "ID",
      minWidth: 50,
    },
    {
      field: "name",
      headerName: "Name",
      minWidth: 200,
      flex: 1,
      renderCell: (params) => {
        return (
          <Typography variant="caption" fontWeight={"bold"}>
            {params.row.name}
          </Typography>
        );
      },
    },
    {
      field: "updated_at",
      headerName: "Updated At",
      minWidth: 200,
      flex: 1,
      renderCell: (params) => {
        return (
          <Typography variant="caption" fontWeight={"bold"}>
            {dayjs(params.row.updated_at).format("DD-MM-YYYY HH:mm:ss")}
          </Typography>
        );
      },
    },
    {
      field: "description",
      headerName: "Description",
      minWidth: 200,
      flex: 2,
      renderCell: (params) => {
        return (
          <Typography variant="caption" fontWeight={"bold"}>
            {params.row.description}
          </Typography>
        );
      },
    },
  ];

  return (
    <Grid container rowSpacing={gridSpacing} columnSpacing={1}>
      <Grid item xs={12}>
        <PageHeaders HeaderIcon={<ManageAccountsIcon />} headerTitle={"User Profile Management"} />
      </Grid>
      <Grid item container xs={12} spacing={1}>
        <Grid item xs={12}>
          <Formik
            initialValues={search}
            validationSchema={applyGlobalValidations(
              Yup.object().shape({
                searchText: Yup.string().notRequired(),
              })
            )}
            onSubmit={(values) => {
              setSearch(values);
            }}
          >
            {() => (
              <Form>
                <Grid container columnSpacing={1} justifyContent={"flex-end"}>
                  <Grid item>
                    <TextField
                      label="Search"
                      placeholder="Search.."
                      name="userName"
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
                    <Button color="primary" variant="contained" sx={{ ...theme.typography.button }} type="submit">
                      View
                    </Button>
                  </Grid>
                  {props.access[0] === "1" && (
                    <Grid item>
                      <Button
                        color="primary"
                        sx={{ ...theme.typography.button }}
                        variant="contained"
                        type="button"
                        disabled={open}
                        onClick={() => {
                          handleOpenUpdateDialog(INITIAL_FORM_STATE, "Create New Profile");
                        }}
                        startIcon={!isMobile && <AddIcon />}
                      >
                        {isMobile ? <AddIcon fontSize="medium" /> : "Create Profile"}
                      </Button>
                    </Grid>
                  )}
                </Grid>
              </Form>
            )}
          </Formik>
        </Grid>
        <Grid item lg={(open || openView) && !matchDownSM ? 7 : 12} md={(open || openView) && !matchDownSM ? 7 : 12} sm={12} xs={12}>
          <Box sx={{ minHeight: 400, width: "100%" }}>
            <DataGrid
              columns={columns}
              loading={false}
              //   loading={listCompany?.isFetched}
              rows={listProfile?.data?.data}
              slots={{
                noRowsOverlay: EmptyResultDataGrid,
                loadingOverlay: () => <LinearProgress />,
              }}
              style={{ overflow: "auto" }}
              sx={{
                "& .MuiDataGrid-cell.stickyColumn": {
                  position: "sticky",
                  left: 0,
                  backgroundColor: `${theme.palette.mode === "light" ? theme.palette.primary.light : theme.palette.background.paper}`,
                  zIndex: 1,
                },
                "& .clicked-row": {
                  backgroundColor: `${theme.palette.secondary.light} !important`,
                },
              }}
              pagination
              getRowId={(row: any) => row.id}
              paginationMode="server"
              rowCount={count}
              disableRowSelectionOnClick
              pageSizeOptions={[10, 25, 50]}
              paginationModel={paginationModel}
              onPaginationModelChange={setPaginationModel}
            />
          </Box>
        </Grid>
        {open && !matchDownSM ? (
          <Grow in={open}>
            <Grid item lg={5} md={5}>
              <MainCard title={dialogTitle}>
                <AddOrUpdateProfile fetchData={() => listProfile.refetch()} initialData={{}} initialItem={initialItem} setOpen={setOpen} />
              </MainCard>
            </Grid>
          </Grow>
        ) : (
          dialog
        )}
        {openView && !matchDownSM ? (
          <Grow in={openView}>
            <Grid item lg={5} md={5}>
              <MainCard title={dialogTitle}>
                <ViewProfile fetchData={() => listProfile.refetch()} initialData={{}} initialItem={initialItem} setOpen={setOpen} />
              </MainCard>
            </Grid>
          </Grow>
        ) : (
          dialogView
        )}
      </Grid>
    </Grid>
  );
};

export default UserProfileManagement;
