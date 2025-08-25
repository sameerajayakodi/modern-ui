import { Grid, Box, Typography, LinearProgress, Button, Chip, Tooltip, IconButton, useMediaQuery, Grow, CircularProgress } from "@mui/material";
import { useTheme } from "@emotion/react";
import { DataGrid, GridAlignment } from "@mui/x-data-grid";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DeleteIcon from "@mui/icons-material/DeleteForever";
import ChecklistIcon from "@mui/icons-material/Checklist";
import DownloadIcon from "@mui/icons-material/Download";

import { gridSpacing } from "../../../store/constants";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { useMemo, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { SET_BREADCRUMBS } from "../../../redux/actions/actions";

import PageHeaders from "../../../utils/ui-components/PageHeaders";
import DatePicker from "../../../utils/ui-components/FormsUI/DatePicker";
import TextField from "../../../utils/ui-components/FormsUI/TextField";
import EmptyResultDataGrid from "../../../utils/ui-components/EmptyResultDataGrid";
import MultipleSelectCheckmarksWrapper from "../../../utils/ui-components/FormsUI/MultipleSelectCheckmarks";
import ViewEditDialog from "../../../utils/ui-components/ViewEditDialog";
import ShowMap from "./ShowMap";
import { openConfirmDialog, closeConfirmDialog } from "../../../utils/ui-components/pop-ups/ConfirmDialog";
import { openSnackBar } from "../../../utils/ui-components/CustomSnackBar";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { exportLocationData, getLocationList, hideLocation } from "../../../assets/api";
import { formatMobile } from "../../../utils/utils";
import { usePermissionContext } from "../../../App";
import dayjs from "dayjs";
import MainCard from "../../../utils/ui-components/MainCard";

function LocationList() {
  const theme: any = useTheme();
  const isBreackPointSM = useMediaQuery(theme.breakpoints.down("md"));
  
  const navigate = useNavigate();
  const { permission } = usePermissionContext();
  const hasViewPermission = permission[3] === "1"; // View location Permission
  const hasDeletePermission = permission[4] === "1"; // Delete location Permission

  const [dialogTitle, setDialogTitle] = useState<string>("");
  const dispatch = useDispatch();
  const [isloadingDelete, setIsLoadingDelete] = useState<number>(0);
  const [refreshTrigger, setRefreshTrigger] = useState(0); // trigger refresh after deletion
  const [listLocations, setListLocations] = useState<any[]>([]);
  const [count, setCount] = useState(0); // for row count of DataGrid
  const [paginationModel, setPaginationModel] = useState(
    // Required model for DataGrid
    {
      page: 0,
      pageSize: 10,
    }
  );
  const [isloading, setIsLoading] = useState(false); // loading state of grid
  const [filterParams, setFilterParams] = useState<any>({
    start_date: null,
    end_date: null,
    mobile: "",
    tracking_status: null,
  });

  useEffect(() => {
    if (!hasViewPermission) {
      openSnackBar("You do not have permission to read contents on this page.", "error", 5000);
      navigate("/");
    }
    // Paginated Fetch

    const formData = {
      ...filterParams,
      page: paginationModel.page + 1, // API expects page to be 1-indexed
      limit: paginationModel.pageSize,
    };

    const fetchData = async () => {
      setIsLoading(true);

      const response = await getLocationList(formData);

      const list = response.data.data.locations || [];
      const pagination = response.data.data.pagination || {};

      setListLocations(list || []);
      setCount(pagination.total_items);

      setIsLoading(false);
    };

    fetchData();
  }, [paginationModel, filterParams, refreshTrigger]);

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
          name: `Location Management`,
          path: null,
          bold: false,
          state: null,
        },
        {
          name: `Location List`,
          path: null,
          bold: false,
          state: null,
        },
      ],
    });
  }, []);

  const STATUS = [
    {
      value: 0,
      label: "Pending",
    },
    {
      value: 1,
      label: "Capturing",
    },
    {
      value: 2,
      label: "Completed",
    },
    {
      value: 3,
      label: "Expired",
    },
  ];

  // const [isDeleting, setIsDeleting] = useState({
  //   start: false,
  //   end: false,
  // }); // state to manage delete operation

  const handleDelete = async (id: number) => {
    closeConfirmDialog();
    setIsLoadingDelete(id);
    try {
      const response = await hideLocation(id);

      if (response.status === 200) {
        openSnackBar("Location deleted successfully", "success", 3000);
        setRefreshTrigger(refreshTrigger + 1); // trigger refresh
      }
    } catch (error) {
      openSnackBar(String(error), "error", 3000);
    } finally {
      setIsLoadingDelete(0);
    }
  };

  const handleConfirm = (id: number) => {
    openConfirmDialog("Delete Location", "Are you sure you want to delete this location? This action cannot be undone.", id, handleDelete);
  };

  const [open, setOpen] = useState(false); // state to open/close ShowMap dialog
  const [loc, setLoc] = useState({
    latitude: 0,
    longitude: 0,
  });

  const handleShowMap = (latitude: number, longitude: number, dialogTitle: string) => {
    setDialogTitle(dialogTitle);
    setLoc({ latitude, longitude });
    setOpen(true);
  };

  const dialog = useMemo(
    () =>
      ViewEditDialog(ShowMap)({
        open: open,
        setOpen: setOpen,
        theme: theme,
        dialogTitle: dialogTitle,
        initialItem: loc,
      }),
    [open]
  );

  const handleCopy = async (textToCopy: string) => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      openSnackBar("Location URL copied.", "success", 2000);
    } catch (err) {
      console.error("Failed to copy: ", err);
    }
  };

  const columns = useMemo(
    () => [
      {
        field: "id",
        headerName: isBreackPointSM ? "ID" : "Reference ID",
        flex: 1,
        maxWidth: 120,
      },
      {
        field: "userMobile",
        headerName: isBreackPointSM ? "Customer No." : "Customer Number",
        flex: 1,
        minWidth: 136,
        align: "center" as GridAlignment,
        headerAlign: "center" as GridAlignment,
        renderCell: (params: any) => {
          return (
            <Typography variant="body2" color="textSecondary">
              {formatMobile(params.row.userMobile)}
            </Typography>
          );
        },
      },
      {
        field: "trackingStatus",
        headerName: "Status",
        headerAlign: "center" as GridAlignment,
        flex: 1,
        maxWidth: 150,
        minWidth: 108,
        align: "center" as GridAlignment,
        renderCell: (params: any) => {
          const status = params.row.trackingStatus;
          const statusLabel = STATUS.find((s) => s.value === status)?.label;
          switch (status) {
            case 0:
              return (
                // theme.palette.warning.main
                <Chip sx={{ backgroundColor: theme.palette.warning.main }} label={statusLabel} />
              );
            case 1:
              return (
                // theme.palette.blue[800]
                <Chip sx={{ backgroundColor: theme.palette.blue[800] }} label={statusLabel} />
              );
            case 2:
              return (
                // theme.palette.success.main
                <Chip sx={{ backgroundColor: theme.palette.success.main }} label={statusLabel} />
              );
            case 3:
              return (
                // theme.palette.error.main
                <Chip sx={{ backgroundColor: theme.palette.error.main }} label={statusLabel} />
              );
          }
        },
      },
      {
        field: "contentCreatedTime",
        headerName: "Created",
        flex: 1,
        headerAlign: "center" as GridAlignment,
        align: "center" as GridAlignment,
        minWidth: 160,
        renderCell: (params: any) => {
          const date = new Date(params.row.contentCreatedTime);
          return (
            <Typography variant="body2" color="textSecondary">
              {date.toLocaleDateString().replace(/\//g, "-")} {date.toLocaleTimeString()}
            </Typography>
          );
        },
      },
      {
        field: "lastUpdatedTime",
        headerName: "Last Updated",
        flex: 1,
        headerAlign: "center" as GridAlignment,
        align: "center" as GridAlignment,
        minWidth: 160,
        renderCell: (params: any) => {
          const date = new Date(params.row.lastUpdatedTime);
          return (
            <Typography variant="body2" color="textSecondary">
              {date.toLocaleDateString().replace(/\//g, "-")} {date.toLocaleTimeString()}
            </Typography>
          );
        },
      },
      ...(hasDeletePermission || hasViewPermission
        ? [
            {
              field: "controls",
              headerName: "",
              flex: 0.5,
              maxWidth: hasDeletePermission && hasViewPermission ? 100 : 70,
              minWidth: hasDeletePermission && hasViewPermission ? 100 : 70,
              renderCell: (params) => {
                const hasLocation = params.row.trackingStatus === 2;
                return (
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "right",
                    }}
                  >
                    {hasViewPermission && (
                      <>
                        <Tooltip title={hasLocation ? "view location" : ""}>
                          <span>
                            <IconButton
                              aria-label="view location"
                              color="primary"
                              onClick={() => {
                                handleShowMap(params.row.latitude, params.row.longitude, `View Location ID : ${params.row.id}`);
                              }}
                              disabled={!hasLocation || !hasViewPermission} // disable if tracking status is not completed OR no view permissions
                            >
                              <VisibilityIcon fontSize="inherit" color="primary" />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip title={hasLocation ? "copy location" : ""}>
                          <span>
                            <IconButton
                              aria-label="copy location"
                              color="primary"
                              onClick={() => {
                                handleCopy(`https://www.google.com/maps?q=${params.row.latitude},${params.row.longitude}&z=15`);
                              }}
                              disabled={!hasLocation || !hasViewPermission} // disable if tracking status is not completed OR no view permissions
                            >
                              <ContentCopyIcon fontSize="inherit" />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </>
                    )}

                    {hasDeletePermission && (
                      <Tooltip title={hasDeletePermission ? "delete location" : ""}>
                        <span>
                          <IconButton
                            aria-label="delete"
                            color="primary"
                            onClick={() => handleConfirm(params.row.id)}
                            disabled={!hasDeletePermission || isloadingDelete === params.row.id} // disable if user does not have delete permission
                          >
                            {isloadingDelete === params.row.id ? (
                              <CircularProgress color="inherit" size={15} />
                            ) : (
                              <DeleteIcon fontSize="inherit" color="error" />
                            )}
                          </IconButton>
                        </span>
                      </Tooltip>
                    )}
                  </Box>
                );
              },
            },
          ]
        : []),
    ],
    [refreshTrigger, loc, isloadingDelete]
  );

  // Validation Schema
  const phoneSchema = Yup.object().shape({
    phone: Yup.string()
      .matches(/^(07\d{8}|947\d{8}|7\d{8})$/, "Invalid mobile numbers pattern detected")
      .notRequired(),
  });

  const handleFilters = async (values: any) => {
    // create tracking status string array
    const status_count = values.status.length;
    const status_array: any = [];
    if (status_count > 0) {
      for (let i = 0; i < status_count; i++) {
        status_array[i] = values.status[i]["value"];
      }
    }

    const formData = {
      start_date: values.start_date ? dayjs(values.start_date).startOf("day") : undefined,
      end_date: values.end_date ? dayjs(values.end_date).endOf("day") : undefined,
      mobile: values.phone?.length === 10 && values.phone[0] === "0" ? values.phone.slice(1) : values.phone ? values.phone : undefined,
      tracking_status: status_array.length > 0 ? status_array : undefined,
    };
    setFilterParams(formData);
  };

  const handleExport = async () => {
    const formData = {
      start_date: filterParams.start_date ? dayjs(filterParams.start_date).startOf("day") : undefined,
      end_date: filterParams.end_date ? dayjs(filterParams.end_date).endOf("day") : undefined,
      mobile: filterParams.mobile ? filterParams.mobile : undefined,
      tracking_status: filterParams.tracking_status ? filterParams.tracking_status : undefined,
    };
    const res = await exportLocationData(formData);
    const url = window.URL.createObjectURL(
      new Blob([res.data], {
        type: res.headers["Content-Type"]?.toString() ?? "application/octet-stream",
      })
    );
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `location-list.csv`);
    document.body.appendChild(link);
    link.click();
  };

  return (
    <Grid container rowSpacing={gridSpacing} columnSpacing={1} justifyContent={"center"}>
      <Grid item md={12} xs={12}>
        <PageHeaders HeaderIcon={<ChecklistIcon />} headerTitle={"Location History"} />
      </Grid>

      <Grid item xs={12} md={12} lg={11}>
        <Formik
          initialValues={{
            start_date: null,
            end_date: null,
            phone: "",
            status: [],
          }}
          validationSchema={phoneSchema}
          onSubmit={(values) => handleFilters(values)}
        >
          {({ values, resetForm }) => (
            <Form>
              <Grid container columnSpacing={1}>
                <Grid item>
                  <DatePicker
                    label="Start Date"
                    name="start_date"
                    maxDate={values.end_date || dayjs()}
                    sx={{ minWidth: "150px", maxWidth: "200px" }}
                  />
                </Grid>
                <Grid item>
                  <DatePicker
                    label="End Date"
                    name="end_date"
                    minDate={values.start_date}
                    maxDate={dayjs()}
                    sx={{ minWidth: "150px", maxWidth: "200px" }}
                  />
                </Grid>
                <Grid item>
                  <TextField label="Customer Phone No." name="phone" sx={{ minWidth: "150px", maxWidth: "200px" }} />
                </Grid>
                <Grid item>
                  <MultipleSelectCheckmarksWrapper name="status" label="Status" sx={{ minWidth: 150, maxWidth: "200px" }} options={STATUS} />
                </Grid>
                <Grid item>
                  <Button variant="contained" type="submit" sx={{ ...theme.typography.button }}>
                    Filter
                  </Button>
                </Grid>
                <Grid item>
                  <Button
                    variant="contained"
                    type="button"
                    onClick={(event) => {
                      event.preventDefault();
                      resetForm();
                      setFilterParams({
                        start_date: null,
                        end_date: null,
                        mobile: "",
                        tracking_status: null,
                      });
                    }}
                    sx={{ ...theme.typography.button }}
                  >
                    Refresh
                  </Button>
                </Grid>

                {hasViewPermission && (
                <Grid item>
                  <Tooltip title="Export list to Excel sheet">
                    <Button
                      variant="contained"
                      type="button"
                      onClick={() => {
                        handleExport();
                      }}
                      sx={{ ...theme.typography.button, minHeight: "32px" }}
                      disabled={!hasViewPermission}
                    >
                      <DownloadIcon />
                    </Button>
                  </Tooltip>
                </Grid>
                )}

              </Grid>
              {/* </Box> */}
            </Form>
          )}
        </Formik>
      </Grid>

      <Grid item xs={12} md={12} lg={11}>
        <Grid container spacing={1} direction="row" justifyContent="left">
          <Grid item xs={open && !isBreackPointSM ? 7 : 12}>
            <DataGrid
              columns={columns}
              rows={listLocations}
              style={{ overflow: "auto" }}
              getRowId={(row: any) => row.id}
              disableRowSelectionOnClick
              paginationMode="server"
              pageSizeOptions={[10, 25, 50]}
              paginationModel={paginationModel}
              onPaginationModelChange={setPaginationModel}
              loading={isloading}
              slots={{
                noRowsOverlay: EmptyResultDataGrid,
                loadingOverlay: () => <LinearProgress />,
              }}
              rowCount={count}
            />
          </Grid>

          {open && !isBreackPointSM ? (
            <Grid item xs={5}>
              <Grow in={open}>
                <MainCard title={dialogTitle}>
                  <ShowMap initialItem={loc} setOpen={setOpen} />
                </MainCard>
              </Grow>
            </Grid>
          ) : (
            dialog
          )}
        </Grid>

        {open && isBreackPointSM && dialog}
      </Grid>
    </Grid>
  );
}

export default LocationList;
