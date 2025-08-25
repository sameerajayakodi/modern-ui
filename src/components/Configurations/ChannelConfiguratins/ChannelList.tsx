import { Box, Button, Grid, Grow, IconButton, InputAdornment, LinearProgress, Tooltip, Typography, useMediaQuery, useTheme } from "@mui/material";
import { gridSpacing } from "../../../store/constants";
import { useEffect, useMemo, useState } from "react";
import { Form, Formik } from "formik";
import { applyGlobalValidations } from "../../../utils/utils";
import * as Yup from "yup";
import TextField from "../../../utils/ui-components/FormsUI/TextField";
import SearchIcon from "@mui/icons-material/Search";
import { isMobile } from "react-device-detect";
import AddIcon from "@mui/icons-material/Add";
import { DataGrid, GridAlignment } from "@mui/x-data-grid";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import EmptyResultDataGrid from "../../../utils/ui-components/EmptyResultDataGrid";
import EditIcon from "@mui/icons-material/Edit";
import ViewEditDialog from "../../../utils/ui-components/ViewEditDialog";
import MainCard from "../../../utils/ui-components/MainCard";
import { ChannelInterface } from "../types";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { getChannelList } from "../../../assets/api";
import AddOrUpdateChannel from "./AddOrUpdateChannel";

const INITIAL_FORM_STATE: ChannelInterface = {
  id: 0,
  channel_name: "",
  medium: "SMS",
  trans_unicode: 0,
  trans_non_unicode: 0,
  promo_unicode: 0,
  promo_non_unicode: 0,
  sms_count: 0,
  data_config: {
    dialog_config: "",
    mobitel_config: "",
    hutch_config: "",
    airtel_config: "",
    lankabell_config: "",
  },
};

const ChannelList = (props: { access: string; role: number; type: "SMS" | "DATA" }) => {
  const theme: any = useTheme();
  const matchDownSM = useMediaQuery(theme.breakpoints.down("md"));
  const { state } = useLocation();
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  const [dialogTitle, setDialogTitle] = useState("");
  const [initialItem, setInitialItem] = useState<ChannelInterface>(INITIAL_FORM_STATE);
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

  const listChannels = useQuery({
    queryKey: ["channels", search, paginationModel],
    queryFn: () => getChannelList({ ...search, type: props.type }, paginationModel),
    enabled: true,
    select: (res) => res.data,
    // placeholderData: false,
    // staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (listChannels?.data?.count && listChannels.data?.count !== count) {
      setCount(listChannels.data?.count);
    }
  }, [listChannels.data?.count]);

  const dialog = useMemo(
    () =>
      ViewEditDialog(AddOrUpdateChannel)({
        open: open,
        setOpen: setOpen,
        dialogTitle: dialogTitle,
        initialItem: initialItem,
        fetchData: () => listChannels.refetch(),
        theme: theme,
        maxWidth: "sm",
        initialData: {},
      }),
    [open]
  );

  const handleOpenUpdateDialog = (company: ChannelInterface, title: string) => {
    setInitialItem(company);
    setDialogTitle(title);
    setOpen(true);
  };

  const columns = [
    ...(props.access[2] === "1" || props.access[1] === "1"
      ? [
          {
            field: "action",
            headerName: "",
            maxWidth: props.access[2] === "1" && props.access[1] === "1" ? (props.type === "SMS" ? 50 : 80) : 50,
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
                  {props.type === "DATA" && props.access[1] === "1" && (
                    <Tooltip title="view">
                      <IconButton
                        aria-label="view"
                        color="primary"
                        onClick={() => {
                          handleOpenUpdateDialog(INITIAL_FORM_STATE, `View Channel : ${params.row.channel_name}`);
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
                          handleOpenUpdateDialog(INITIAL_FORM_STATE, `Update Channel : ${params.row.channel_name}`);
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
        ]
      : []),
    {
      field: "id",
      headerName: "ID",
      minWidth: 50,
    },
    {
      field: "channel_name",
      headerName: "Channel Name",
      minWidth: 150,
      flex: 1,
      renderCell: (params) => {
        return (
          <Typography variant="caption" fontWeight={"bold"}>
            {params.row.channel_name}
          </Typography>
        );
      },
    },
    {
      field: "trans_non_unicode",
      headerName: "Trans. Non Unicode",
      minWidth: 150,
      flex: 1,
      align: "right" as GridAlignment,
    },
    {
      field: "trans_unicode",
      headerName: "Trans. Unicode",
      minWidth: 120,
      flex: 1,
      align: "right" as GridAlignment,
    },
    {
      field: "promo_non_unicode",
      headerName: "Promo. Non Unicode",
      minWidth: 150,
      flex: 1,
      align: "right" as GridAlignment,
    },
    {
      field: "promo_unicode",
      headerName: "Promo. Unicode",
      minWidth: 130,
      flex: 1,
      align: "right" as GridAlignment,
    },
    {
      field: "sms_count",
      headerName: "SMS Count",
      minWidth: 100,
      flex: 1,
      align: "right" as GridAlignment,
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
                          handleOpenUpdateDialog(INITIAL_FORM_STATE, props.type === "SMS" ? "Create SMS Channel" : "Create Data Channel");
                        }}
                        startIcon={!isMobile && <AddIcon />}
                      >
                        {isMobile ? <AddIcon fontSize="medium" /> : props.type === "SMS" ? "Create SMS Channel" : "Create Data Channel"}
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
              rows={listChannels?.data?.data}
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
                <AddOrUpdateChannel fetchData={() => listChannels.refetch()} initialData={{}} initialItem={initialItem} setOpen={setOpen} />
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

export default ChannelList;
