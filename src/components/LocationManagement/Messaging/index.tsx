// Message List Component

import { Grid, Typography, LinearProgress, Button, useMediaQuery, Tooltip } from "@mui/material";
import { useTheme } from "@emotion/react";
import ChatIcon from "@mui/icons-material/Chat";
import DownloadIcon from "@mui/icons-material/Download";
import { DataGrid, GridAlignment } from "@mui/x-data-grid";

import { gridSpacing } from "../../../store/constants";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import { useMemo, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { SET_BREADCRUMBS } from "../../../redux/actions/actions";

import PageHeaders from "../../../utils/ui-components/PageHeaders";
import DatePicker from "../../../utils/ui-components/FormsUI/DatePicker";
import TextField from "../../../utils/ui-components/FormsUI/TextField";
import EmptyResultDataGrid from "../../../utils/ui-components/EmptyResultDataGrid";
import { openSnackBar } from "../../../utils/ui-components/CustomSnackBar";

import { exportMessageList, getMessageList } from "../../../assets/api";
import { formatMobile } from "../../../utils/utils";
import { usePermissionContext } from "../../../App";
import dayjs, { Dayjs } from "dayjs";
import { useNavigate } from "react-router-dom";

function MessageHistory() {
  const theme: any = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { permission } = usePermissionContext();
  const hasReadAccess = permission[3] === "1";

  const [listMessages, setListMessages] = useState<any[]>([]);
  const [count, setCount] = useState(0); // for row count of DataGrid
  const [paginationModel, setPaginationModel] = useState(
    // Required model for DataGrid
    {
      page: 0,
      pageSize: 10,
    }
  );
  const [isLoading, setIsLoading] = useState(false); // loading state of grid
  const [filterParams, setFilterParams] = useState<{
    start_date: Dayjs | null;
    end_date: Dayjs | null;
    mobile: string;
  }>({
    start_date: null,
    end_date: null,
    mobile: "",
  });

  useEffect(() => {
    if (!hasReadAccess) {
      openSnackBar("You do not have permission to read contents on this page.", "error", 5000);
      navigate("/");
    }
    // Paginated Fetch
    const formData = {
      start_date: filterParams.start_date ? filterParams.start_date?.startOf("day") : undefined,
      end_date: filterParams.end_date ? filterParams.end_date?.endOf("day") : undefined,
      mobile: filterParams.mobile ? filterParams.mobile : undefined,
      page: paginationModel.page + 1, // API expects page to be 1-indexed
      limit: paginationModel.pageSize,
    };
    const fetchData = async () => {
      setIsLoading(true);

      const response = await getMessageList(formData);

      const list = response.data.data.messages || [];
      const pagination = response.data.data.pagination || {};
      setCount(pagination.total_items);
      setListMessages(list || []);
      setIsLoading(false);
    };

    fetchData();
  }, [paginationModel.page, paginationModel.pageSize, filterParams]);

  const handleFilters = async (values: { start_date: Dayjs | null; end_date: Dayjs | null; mobile: string }) => {
    const formData = {
      start_date: values.start_date ? values.start_date : null,
      end_date: values.end_date ? values.end_date : null,
      mobile: values.mobile ? values.mobile : "",
    };
    setFilterParams(formData);
  };

  const handleExport = async () => {
    const formData = {
      start_date: filterParams.start_date ? dayjs(filterParams.start_date).startOf("day") : undefined,
      end_date: filterParams.end_date ? dayjs(filterParams.end_date).endOf("day") : undefined,
      mobile: filterParams.mobile ? filterParams.mobile : undefined,
    };
    const res = await exportMessageList(formData);
    const url = window.URL.createObjectURL(
      new Blob([res.data], {
        type: res.headers["Content-Type"]?.toString() ?? "application/octet-stream",
      })
    );
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `message-list.csv`);
    document.body.appendChild(link);
    link.click();
  };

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
          name: `Message History`,
          path: null,
          bold: false,
          state: null,
        },
      ],
    });
  }, []);

  const columns = useMemo(
    () => [
      { field: "id", headerName: "Reference ID", flex: 1, minWidth: 120 },
      {
        field: "contentSentTime",
        headerName: "Sent On",
        width: 180,
        align: "center" as GridAlignment,
        renderCell: (params: any) => {
          let date
          params.row.contentSentTime!==null ? date = new Date(params.row.contentSentTime) : date = null
          return (
            <Typography variant="body2" color="textSecondary">
              {date !== null ? date.toLocaleDateString().replace(/\//g, "-") : "-"} {date !== null ? date.toLocaleTimeString() : ""}
            </Typography>
          );
        },
      },
      {
        field: "userMobile",
        headerName: "Customer Number",
        flex: 1,
        minWidth: 150,
        renderCell: (params: any) => {
          return (
            <Typography variant="body2" color="textSecondary">
              {formatMobile(params.row.userMobile)}
            </Typography>
          );
        },
      },
      { field: "adminName", headerName: "Agent", flex: 1, minWidth: 120 },
      { field: "msgContent", headerName: "Message", flex: 5, minWidth: 1000 },
    ],
    []
  );

  // Validation Schema
  const phoneSchema = Yup.object().shape({
    mobile: Yup.string()
      .matches(/^(07\d{8}|947\d{8}|7\d{8})$/, "Invalid mobile numbers pattern detected")
      .notRequired(),
  });

  return (
    <Grid container rowSpacing={gridSpacing} columnSpacing={1} justifyContent={"center"}>
      <Grid item md={12} xs={12}>
        <PageHeaders HeaderIcon={<ChatIcon />} headerTitle={"Message History"} />
      </Grid>

      <Grid item xs={12}>
        <Formik initialValues={filterParams} validationSchema={phoneSchema} onSubmit={(values) => handleFilters(values)}>
          {({ values, resetForm }) => (
            <Form>
              <Grid container columnSpacing={2}>
                <Grid item xs={isMobile ? 12 : undefined}>
                  <DatePicker label="Start Date" name="start_date" maxDate={values.end_date || dayjs()} />
                </Grid>
                <Grid item xs={isMobile ? 12 : undefined}>
                  <DatePicker label="End Date" name="end_date" minDate={values.start_date} maxDate={dayjs()} />
                </Grid>
                <Grid item xs={isMobile ? 12 : undefined}>
                  <TextField label="Customer Phone No." name="mobile" />
                </Grid>
                <Grid item>
                  <Button type="submit" variant="contained" sx={{ ...theme.typography.button }}>
                    Filter
                  </Button>
                </Grid>
                <Grid item>
                  <Button
                    type="button"
                    variant="contained"
                    sx={{ ...theme.typography.button }}
                    onClick={(event) => {
                      event.preventDefault();
                      resetForm();
                      setFilterParams({
                        start_date: null,
                        end_date: null,
                        mobile: "",
                      });
                    }}
                  >
                    Refresh
                  </Button>
                </Grid>

                {hasReadAccess && (
                <Grid item>
                  <Tooltip title="Export list to Excel sheet">
                    <Button
                      variant="contained"
                      type="button"
                      onClick={() => {
                        handleExport();
                      }}
                      sx={{ ...theme.typography.button, minHeight: "32px" }}
                      disabled={!hasReadAccess}
                    >
                      <DownloadIcon />
                    </Button>
                  </Tooltip>
                </Grid>
                )}

              </Grid>
            </Form>
          )}
        </Formik>
      </Grid>

      <Grid item xs={12}>
        <DataGrid
          columns={columns}
          rows={listMessages}
          style={{ overflow: "auto" }}
          getRowId={(row: any) => row.id}
          disableRowSelectionOnClick
          pagination
          paginationMode="server"
          pageSizeOptions={[10, 25, 50]}
          paginationModel={paginationModel}
          onPaginationModelChange={setPaginationModel}
          loading={isLoading}
          slots={{
            noRowsOverlay: EmptyResultDataGrid,
            loadingOverlay: () => <LinearProgress />,
          }}
          rowCount={count}
        />
      </Grid>
    </Grid>
  );
}

export default MessageHistory;
