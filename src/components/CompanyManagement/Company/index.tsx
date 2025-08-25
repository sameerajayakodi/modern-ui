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
import PageHeaders from "../../../utils/ui-components/PageHeaders";
import ApartmentIcon from "@mui/icons-material/Apartment";
import { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { SET_BREADCRUMBS } from "../../../redux/actions/actions";
import { Form, Formik } from "formik";
import { applyGlobalValidations, currencyFormat, formatMobile } from "../../../utils/utils";
import * as Yup from "yup";
import TextField from "../../../utils/ui-components/FormsUI/TextField";
import SearchIcon from "@mui/icons-material/Search";
import { isMobile } from "react-device-detect";
import AddIcon from "@mui/icons-material/Add";
import { DataGrid, GridAlignment } from "@mui/x-data-grid";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { getComapnyList } from "../../../assets/api";
import EmptyResultDataGrid from "../../../utils/ui-components/EmptyResultDataGrid";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import ViewEditDialog from "../../../utils/ui-components/ViewEditDialog";
import AddOrUpdateCompany from "./AddOrUpdateCompany";
import MainCard from "../../../utils/ui-components/MainCard";
import { CompanyInterface } from "../types";

const INITIAL_FORM_STATE: CompanyInterface = {
  id: 0,
  business_name: "",
  address: "",
  mobile: "",
  email: "",
  isPrepaid: "PREPAID",
  status: true,
  is_blacklist_bypass: "BYSPASS",
  industry: 0,
  priotiry: 0,
};

const CompanyManagement = (props: { access: string; role: number }) => {
  const dispatch = useDispatch();
  const theme: any = useTheme();
  const matchDownSM = useMediaQuery(theme.breakpoints.down("md"));
  const { state } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  const [dialogTitle, setDialogTitle] = useState("");
  const [initialItem, setInitialItem] = useState<CompanyInterface>(INITIAL_FORM_STATE);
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
    window.history.replaceState({}, "");

    dispatch({
      type: SET_BREADCRUMBS,
      payload: [
        { name: "Home", path: "/Dashboard", bold: true, state: null },
        {
          name: "Client Company",
          path: null,
          bold: false,
          state: null,
        },
      ],
    });
  }, []);

  const listCompany = useQuery({
    queryKey: ["companyList", search, paginationModel],
    queryFn: () => getComapnyList(search, paginationModel),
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
      ViewEditDialog(AddOrUpdateCompany)({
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

  const handleOpenUpdateDialog = (company: CompanyInterface, title: string) => {
    setInitialItem(company);
    setDialogTitle(title);
    setOpen(true);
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
                    navigate(`/company/${params.row.id}`, { state: { data: params.row, search: search, paginationModel: paginationModel } });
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
                        business_name: "",
                        address: "",
                        mobile: "",
                        email: "",
                        isPrepaid: "PREPAID",
                        status: true,
                        is_blacklist_bypass: "BYSPASS",
                        industry: 0,
                        priotiry: 0,
                      },
                      `Update Company : ${params.row.business_name}`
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
      field: "business_name",
      headerName: "Business Name",
      minWidth: 200,
      flex: 1,
      renderCell: (params) => {
        return (
          <Typography variant="caption" fontWeight={"bold"}>
            {params.row.business_name}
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
      field: "isPrepaid",
      headerName: "Account Type",
      minWidth: 120,
      align: "center" as GridAlignment,
      renderCell: (params) => {
        return params.row.isPrepaid === 1 ? <Chip color="primary" label="Prepaid" /> : <Chip color="secondary" label="Postpaid" />;
      },
    },
    {
      field: "wallet_amount",
      headerName: "Wallet Amount",
      minWidth: 150,
      align: "right" as GridAlignment,
      flex: 1,
      renderCell: (params) => {
        return (
          <Typography variant="caption" fontWeight={"bold"}>
            {currencyFormat(params.row.wallet_amount, "", 2)}
          </Typography>
        );
      },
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
      field: "is_blacklist_bypass",
      headerName: "Blacklist Bypass",
      minWidth: 150,
      align: "center" as GridAlignment,
      renderCell: (params) => {
        return params.row.is_blacklist_bypass === 1 ? <Chip color="primary" label="Bypass" /> : "-";
      },
    },
    {
      field: "email",
      headerName: "Email",
      minWidth: 200,
      flex: 1,
    },
    {
      field: "address",
      headerName: "Address",
      minWidth: 200,
      flex: 1,
    },
  ];

  return (
    <Grid container rowSpacing={gridSpacing} columnSpacing={1}>
      <Grid item xs={12}>
        <PageHeaders HeaderIcon={<ApartmentIcon />} headerTitle={"Company Management"} />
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
                      sx={{ width: 200 }}
                      name="userName"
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
                          handleOpenUpdateDialog(INITIAL_FORM_STATE, "Create New Company");
                        }}
                        startIcon={!isMobile && <AddIcon />}
                      >
                        {isMobile ? <AddIcon fontSize="medium" /> : "Create Company"}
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
                <AddOrUpdateCompany fetchData={() => listCompany.refetch()} initialData={{}} initialItem={initialItem} setOpen={setOpen} />
              </MainCard>
            </Grid>
          </Grow>
        ) : (
          dialog
        )}
      </Grid>
    </Grid>
  );
};

export default CompanyManagement;
