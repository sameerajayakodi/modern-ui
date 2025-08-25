import {
  Box,
  Button,
  Chip,
  Grid,
  Grow,
  IconButton,
  InputAdornment,
  LinearProgress,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { gridSpacing } from "../../../store/constants";
import { useEffect, useMemo, useState } from "react";
import { Form, Formik } from "formik";
import { applyGlobalValidations, formatMobile } from "../../../utils/utils";
import * as Yup from "yup";
import TextField from "../../../utils/ui-components/FormsUI/TextField";
import SearchIcon from "@mui/icons-material/Search";
import { isMobile } from "react-device-detect";
import AddIcon from "@mui/icons-material/Add";
import { DataGrid, GridAlignment } from "@mui/x-data-grid";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import { getParentUserList } from "../../../assets/api";
import EmptyResultDataGrid from "../../../utils/ui-components/EmptyResultDataGrid";
import EditIcon from "@mui/icons-material/Edit";
import ViewEditDialog from "../../../utils/ui-components/ViewEditDialog";
import MainCard from "../../../utils/ui-components/MainCard";
import { ParentUserInterface } from "../types";
import AddOrUpdateParentUser from "./AddOrUpdateParentUser";
import KeyIcon from "@mui/icons-material/Key";
import ResetPassword from "../ResetPassword";

const PARENT_USER_INITIAL_FORM_STATE: ParentUserInterface = {
  id: 0,
  business_id: 0,
  first_name: "",
  last_name: "",
  mobile: "",
  email: "",
  profile_id: 0,
  username: "",
  password: "",
  confirm_password: "",
  rateCard_id: 0,
  assign_channels: [],
  first_level_approver: 0,
  allow_second_level_approver: false,
  second_level_approver: 0,
  status: true,
  is_lock: true,
  max_contact_list_count: 0,
  is_opt_out_bypass: "NO_BYPASS",
};

const ParentUserManagement = (props: { access: string; role: number }) => {
  const theme: any = useTheme();
  const matchDownSM = useMediaQuery(theme.breakpoints.down("md"));
  const { state } = useLocation();
  const [open, setOpen] = useState(false);
  const [openResetPassword, setOpenResetPassword] = useState(false);
  const [count, setCount] = useState(0);
  const [dialogTitle, setDialogTitle] = useState("");
  const [initialItem, setInitialItem] = useState<ParentUserInterface>(PARENT_USER_INITIAL_FORM_STATE);
  const [search, setSearch] = useState<{ searchText: string }>(
    state?.search || {
      searchText: "",
    }
  );
  const [paginationModel, setPaginationModel] = useState(
    state?.paginationModel || {
      page: 0,
      pageSize: 10,
    }
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const listCompany = useQuery({
    queryKey: ["parentlist", search, paginationModel],
    queryFn: () => getParentUserList(search, paginationModel),
    enabled: true,
    select: (res) => res.data,
    // placeholderData: false,
    // staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (listCompany?.data?.count && listCompany.data?.count !== count) {
      setCount(listCompany.data?.count);
    }
  }, [listCompany.data?.count]);

  const dialog = useMemo(
    () =>
      ViewEditDialog(AddOrUpdateParentUser)({
        open: open,
        setOpen: setOpen,
        dialogTitle: dialogTitle,
        initialItem: initialItem,
        fetchData: () => listCompany.refetch(),
        theme: theme,
        maxWidth: "sm",
        initialData: {},
      }),
    [open]
  );

  const resetPasswordDialog = useMemo(
    () =>
      ViewEditDialog(ResetPassword)({
        open: openResetPassword,
        setOpen: setOpenResetPassword,
        dialogTitle: `Reset User Passeword - ${initialItem?.first_name} ${initialItem?.last_name}`,
        initialItem: {
          id: initialItem?.id,
          password: "",
          old_password: "",
          confirm_password: "",
        },
        fetchData: () => listCompany.refetch(),
        theme: theme,
        maxWidth: "sm",
        initialData: {},
      }),
    [openResetPassword]
  );

  const handleOpenUpdateDialog = (company: ParentUserInterface, title: string) => {
    setInitialItem(company);
    setDialogTitle(title);
    setOpen(true);
  };

  const columns = [
    ...(props.access[2] === "1"
      ? [
          {
            field: "action",
            headerName: "",
            maxWidth: 80,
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
                  {props.access[2] === "1" && (
                    <>
                      <Tooltip title="update">
                        <IconButton
                          aria-label="view"
                          color="primary"
                          onClick={() => {
                            handleOpenUpdateDialog(
                              PARENT_USER_INITIAL_FORM_STATE,
                              `Update Parent : ${params.row.first_name} ${params.row.last_name}`
                            );
                          }}
                        >
                          <EditIcon fontSize="inherit" color="primary" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Reset Password">
                        <IconButton
                          aria-label="view"
                          color="primary"
                          onClick={() => {
                            setInitialItem(params.row);
                            setOpenResetPassword(true);
                          }}
                        >
                          <KeyIcon fontSize="inherit" color="primary" />
                        </IconButton>
                      </Tooltip>
                    </>
                  )}
                </Box>
              );
            },
          },
        ]
      : []),
    {
      field: "id",
      headerName: "ID",
      minWidth: 50,
    },
    {
      field: "first_name",
      headerName: "First Name",
      minWidth: 150,
      flex: 1,
      renderCell: (params) => {
        return (
          <Typography variant="caption" fontWeight={"bold"}>
            {params.row.first_name}
          </Typography>
        );
      },
    },
    {
      field: "last_name",
      headerName: "Last Name",
      minWidth: 150,
      flex: 1,
      renderCell: (params) => {
        return (
          <Typography variant="caption" fontWeight={"bold"}>
            {params.row.last_name}
          </Typography>
        );
      },
    },
    {
      field: "username",
      headerName: "Username",
      minWidth: 150,
      flex: 1,
      renderCell: (params) => {
        return (
          <Typography variant="caption" fontWeight={"bold"}>
            {params.row.username}
          </Typography>
        );
      },
    },
    {
      field: "mobile",
      headerName: "Mobile",
      minWidth: 130,
      renderCell: (params) => {
        return (
          <Typography variant="caption" fontWeight={"bold"}>
            {formatMobile(params.row.mobile)}
          </Typography>
        );
      },
    },
    {
      field: "profile_id",
      headerName: "Profile",
      minWidth: 100,
    },
    {
      field: "max_contact_list_count",
      headerName: "Max contacts",
      minWidth: 120,
      align: "right" as GridAlignment,
    },
    {
      field: "status",
      headerName: "Status",
      minWidth: 100,
      align: "center" as GridAlignment,
      renderCell: (params) => {
        return params.row.status === 1 ? <Chip color="success" label="Active" /> : <Chip color="error" label="Inactive" />;
      },
    },
    {
      field: "is_lock",
      headerName: "Is Lock",
      minWidth: 100,
      align: "center" as GridAlignment,
      renderCell: (params) => {
        return params.row.is_lock === 0 ? "" : <Chip color="error" label="Locked" />;
      },
    },
    {
      field: "is_opt_out_bypass",
      headerName: "Opt Out Bypass",
      minWidth: 120,
      align: "center" as GridAlignment,
      renderCell: (params) => {
        return params.row.is_opt_out_bypass === 1 ? <Chip color="primary" label="Bypass" /> : "";
      },
    },
    {
      field: "email",
      headerName: "Email",
      minWidth: 200,
      flex: 1,
    },
  ];

  return (
    <Grid container rowSpacing={gridSpacing} columnSpacing={1}>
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
                          handleOpenUpdateDialog(PARENT_USER_INITIAL_FORM_STATE, "Create New Parent");
                        }}
                        startIcon={!isMobile && <AddIcon />}
                      >
                        {isMobile ? <AddIcon fontSize="medium" /> : "Create Parent"}
                      </Button>
                    </Grid>
                  )}
                </Grid>
              </Form>
            )}
          </Formik>
        </Grid>
        <Grid item lg={open && !matchDownSM ? 7 : 12} md={open && !matchDownSM ? 7 : 12} sm={12} xs={12}>
          <Box sx={{ minHeight: 400, width: "100%" }}>
            <DataGrid
              columns={columns}
              loading={false}
              //   loading={listCompany?.isFetched}
              rows={listCompany?.data?.data}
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
                <AddOrUpdateParentUser fetchData={() => listCompany.refetch()} initialData={{}} initialItem={initialItem} setOpen={setOpen} />
              </MainCard>
            </Grid>
          </Grow>
        ) : (
          dialog
        )}
      </Grid>
      {resetPasswordDialog}
    </Grid>
  );
};

export default ParentUserManagement;
