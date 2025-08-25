import { useEffect, useState } from "react";
import {
  Box,
  Button,
  IconButton,
  Typography,
  Grid,
  CircularProgress,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
} from "@mui/material";
import { DataGrid, GridAlignment } from "@mui/x-data-grid";
import EmptyResultDataGrid from "../../utils/ui-components/EmptyResultDataGrid";
import VisibilityIcon from "@mui/icons-material/Visibility";
import LinearProgress from "@mui/material/LinearProgress";
import moment from "moment";
import { useTheme } from "@mui/material/styles";
import { currencyFormat, findCampaignStatus, formatMobile } from "../../utils/utils";
import { useNavigate } from "react-router-dom";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import DateTimePicker from "../../utils/ui-components/FormsUI/DatePicker";
import dayjs, { Dayjs } from "dayjs";
import MultipleSelectCheckmarksWrapper from "../../utils/ui-components/FormsUI/MultipleSelectCheckmarks";
import XLSX from "sheetjs-style";
import RadioGroupWrapper from "../../utils/ui-components/FormsUI/RadioGroup";
import DownloadIcon from "@mui/icons-material/Download";
import { useSelector } from "react-redux";
import { getState } from "../../redux/actions/actions";
// import { ReportService } from "../../assets/_services/report-service";
import SelectWrapper from "../../utils/ui-components/FormsUI/Select";
// import { UserService } from "../../assets/_services/user-service";
// import AutoCompleteSearchWrapper from "../../utils/ui-components/FormsUI/AutoCompleteSearch";
import CommentIcon from "@mui/icons-material/Comment";

const STATUS = [
  {
    value: 0,
    label: "Pending",
  },
  {
    value: 1,
    label: "Running",
  },
  {
    value: 2,
    label: "Completed",
  },
  {
    value: 3,
    label: "Processing",
  },
  // {
  //     value: 4,
  //     label: 'Modified',
  // },
  // {
  //     value: 5,
  //     label: 'Pause',
  // },
  {
    value: 6,
    label: "Expired",
  },
  // {
  //     value: 7,
  //     label: 'Stopped',
  // },
];

const MESSAGE_TYPE = [
  {
    value: 3,
    label: "All",
  },
  {
    value: 1,
    label: "Transactional",
  },
  {
    value: 2,
    label: "Promotional",
  },
];

const CAMPAIGN_TYPE = [
  {
    value: 0,
    label: "Single API Campaigns",
  },
  {
    value: 1,
    label: "Bulk API Campaigns",
  },
];

export interface SearchInterface {
  fromDate: Dayjs | string;
  toDate: Dayjs | string;
  campaignStatus: number[];
  messageType: number;
  campaignType: number;
  // user: number | string;
  user: { value: number | string; label: string };
  apiUser: number | string;
}

function CampaignUses({ state, value }: { state: any; value: number }) {
  const authState = useSelector((state: any) => state.auth.authData);
  const user = getState(authState);
  const theme: any = useTheme();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [count, setCount] = useState(0);
  const [usesData, setUsesData]: any[] = useState([]);
  const [isDownloadLoading, setIsDownloadLoading] = useState(false);
  const [columns, setColumns] = useState<any[]>([]);
  const [search, setSearch] = useState<SearchInterface>({
    fromDate: state?.search?.fromDate || dayjs().subtract(30, "days").format("YYYY-MM-DD"),
    toDate: state?.search?.toDate || dayjs().add(1, "day").format("YYYY-MM-DD"),
    campaignStatus: state?.search?.campaignStatus || [],
    messageType: Number(state?.search?.messageType) || 3,
    campaignType: Number(state?.search?.campaignType) || 0,
    user: state?.search?.user || { value: "All", label: "All" },
    apiUser: state?.search?.apiUser || "ALL",
  });
  const [open, setOpen] = useState(false);
  const [messageContent, setMessageContent] = useState("");

  const [apiUserList, setApiUserList]: any[] = useState([{ value: "ALL", label: "All" }]);

  const [paginationModel, setPaginationModel] = useState(
    state?.paginationModel || {
      page: 0,
      pageSize: 10,
    }
  );

  useEffect(() => {
    window.history.replaceState({}, "");
    if (Number(user.role) === 2) {
      getApiUserlist("");
    }
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchData(search);
  }, [paginationModel]);

  useEffect(() => {
    setColumns([
      {
        field: "action",
        filterable: false,
        headerName: "",
        sortable: false,
        disableExport: false,
        width: Number(search.campaignType) === 0 ? 50 : 80,
        headerClassName: "stickyActionHeader",
        cellClassName: "stickyColumn",
        renderCell: (params: any) => {
          return (
            <>
              {Number(search.campaignType) === 1 && (
                <Tooltip title="View Delivery Report" placement="left">
                  <IconButton
                    onClick={() => {
                      if (Number(search.campaignType) === 1) {
                        navigate(`/reports/api-report/1/${params.row.id}`, {
                          state: {
                            paginationModel: paginationModel,
                            search: search,
                            data: params.row,
                            value: value,
                          },
                        });
                      }
                    }}
                  >
                    <VisibilityIcon fontSize="inherit" color={Number(search.campaignType) === 0 ? "disabled" : "primary"} />
                  </IconButton>
                </Tooltip>
              )}
              <Tooltip title="Message Content" placement="left">
                <IconButton
                  onClick={() => {
                    setMessageContent(params.row?.message || "");
                    setOpen(true);
                  }}
                >
                  <CommentIcon fontSize="inherit" color="primary" />
                </IconButton>
              </Tooltip>
            </>
          );
        },
      },
      {
        field: "id",
        filterable: false,
        headerName: "ID",
        sortable: false,
        disableExport: false,
        minWidth: 80,
        flex: 1,
      },
      {
        field: "campaign_ref_id",
        filterable: false,
        headerName: "Referance ID",
        sortable: false,
        disableExport: false,
        minWidth: 250,
        flex: 3,
      },
      {
        field: "user_name",
        filterable: false,
        headerName: "Creator",
        sortable: false,
        disableExport: false,
        minWidth: 120,
        flex: 1,
      },
      {
        field: "campaignType",
        filterable: false,
        headerName: "Campaign Type",
        sortable: false,
        disableExport: false,
        minWidth: 150,
        align: "center" as GridAlignment,
        flex: 1,
        renderCell: (params: any) => {
          return params.row.campaign_type === 0 ? (
            <Typography variant="overline" fontWeight={"bold"} color={"primary"}>
              Transactional
            </Typography>
          ) : (
            <Typography variant="overline" fontWeight={"bold"} color={"orange.main"}>
              Promotional
            </Typography>
          );
        },
      },
      {
        field: "mask",
        filterable: false,
        headerName: "Mask",
        sortable: false,
        disableExport: false,
        minWidth: 130,
        flex: 1,
      },
      {
        field: "campaignStatus",
        filterable: false,
        headerName: "Status",
        sortable: false,
        disableExport: false,
        align: "center" as GridAlignment,
        minWidth: 180,
        flex: 1,
        renderCell: (params: any) => {
          return (
            <Typography variant="overline" fontWeight={"bold"} color={findCampaignStatus(params.row.campaign_status).color}>
              {findCampaignStatus(params.row.campaign_status).status}
            </Typography>
          );
        },
      },
      {
        field: "channel_name",
        filterable: false,
        headerName: "Channel",
        sortable: false,
        disableExport: false,
        minWidth: 150,
        flex: 1,
      },
      {
        field: "execution_start_time",
        filterable: false,
        headerName: "Executed AT",
        sortable: false,
        disableExport: false,
        minWidth: 130,
        flex: 2,
        renderCell: (params: any) => {
          return params.row.execution_start_time ? (
            <div style={{ textAlign: "center", width: "100%", paddingRight: 10 }}>
              <Typography variant="caption" fontWeight={"bold"}>
                {moment.utc(params.row.execution_start_time).format("YYYY-MM-DD HH:mm:ss")}
              </Typography>
            </div>
          ) : (
            <div style={{ textAlign: "center", width: "100%", paddingRight: 10 }}>-</div>
          );
        },
      },
      {
        field: "createdTimeStamp",
        filterable: false,
        headerName: "Created AT",
        sortable: false,
        disableExport: false,
        minWidth: 130,
        flex: 2,
        renderCell: (params: any) => {
          return params.row.created_timestamp ? (
            <div style={{ textAlign: "center", width: "100%", paddingRight: 10 }}>
              <Typography variant="caption" fontWeight={"bold"}>
                {moment.utc(params.row.created_timestamp).format("YYYY-MM-DD HH:mm:ss")}
              </Typography>
            </div>
          ) : (
            <div style={{ textAlign: "center", width: "100%", paddingRight: 10 }}>-</div>
          );
        },
      },
      {
        field: "completed_timestamp",
        filterable: false,
        headerName: "Completed AT",
        sortable: false,
        disableExport: false,
        minWidth: 130,
        flex: 2,
        renderCell: (params: any) => {
          return params.row.completed_timestamp ? (
            <div style={{ textAlign: "center", width: "100%", paddingRight: 10 }}>
              <Typography variant="caption" fontWeight={"bold"}>
                {moment.utc(params.row.completed_timestamp).format("YYYY-MM-DD HH:mm:ss")}
              </Typography>
            </div>
          ) : (
            <div style={{ textAlign: "center", width: "100%", paddingRight: 10 }}>-</div>
          );
        },
      },
      {
        field: "scheduledTimeStamp",
        filterable: false,
        headerName: "Schedule AT",
        sortable: false,
        disableExport: false,
        minWidth: 130,
        flex: 2,
        renderCell: (params: any) => {
          return params.row.scheduled_timestamp ? (
            <div style={{ textAlign: "center", width: "100%", paddingRight: 10 }}>
              <Typography variant="caption" fontWeight={"bold"}>
                {moment.utc(params.row.scheduled_timestamp).format("YYYY-MM-DD HH:mm:ss")}
              </Typography>
            </div>
          ) : (
            <div style={{ textAlign: "center", width: "100%", paddingRight: 10 }}>-</div>
          );
        },
      },
      ...(Number(search.campaignType) === 0
        ? [
            {
              field: "numb_tbl_msisdn",
              filterable: false,
              headerName: "Receiver",
              sortable: false,
              disableExport: false,
              width: 130,
              renderCell: (params: any) => {
                return params.row.numb_tbl_msisdn ? formatMobile(params.row.numb_tbl_msisdn) : "-";
              },
            },
          ]
        : []),
      {
        field: "total_number_count",
        filterable: false,
        headerName: "Total Target Base",
        sortable: false,
        disableExport: false,
        minWidth: 140,
        flex: 2,
        renderCell: (params: any) => {
          return <div style={{ textAlign: "right", width: "100%", paddingRight: 10 }}>{params.row.total_number_count}</div>;
        },
      },
      {
        field: "total_successful_submitted_number_count",
        filterable: false,
        headerName: "Successful Submission",
        sortable: false,
        disableExport: false,
        minWidth: 200,
        flex: 2,
        renderCell: (params: any) => {
          return <div style={{ textAlign: "right", width: "100%", paddingRight: 10 }}>{params.row.total_successful_submitted_number_count}</div>;
        },
      },
      {
        field: "total_successful_delivered_number_count",
        filterable: false,
        headerName: "Successful Delivery",
        sortable: false,
        disableExport: false,
        minWidth: 160,
        flex: 2,
        renderCell: (params: any) => {
          return <div style={{ textAlign: "right", width: "100%", paddingRight: 10 }}>{params.row.total_successful_delivered_number_count}</div>;
        },
      },
      {
        field: "campaign_cost",
        filterable: false,
        headerName: "Campaign Cost",
        sortable: false,
        disableExport: false,
        minWidth: 150,
        flex: 2,
        renderCell: (params: any) => {
          return (
            <div style={{ textAlign: "right", width: "100%", paddingRight: 10 }}>
              {currencyFormat(Number(params.row.initial_campaign_cost), "", 2)}
            </div>
          );
        },
      },
    ]);
  }, [search]);

  const fetchData = (searchObject: SearchInterface) => {
    let formData;
    formData = {
      fromDate: searchObject?.fromDate,
      toDate: searchObject?.toDate,
      campaignStatus: searchObject?.campaignStatus.map((item: any) => item.value),
      campaignType: searchObject?.messageType - 1,
    };

    if (Number(user.role) === 1 && !(searchObject.user.value === "All" || searchObject.user.value === "")) {
      formData = {
        ...formData,
        parentId: searchObject?.user.value,
      };
      if (searchObject.apiUser !== "ALL") {
        formData = {
          ...formData,
          apiUserId: searchObject?.apiUser,
        };
      }
    } else if (Number(user.role) !== 1 && searchObject.apiUser !== "ALL") {
      formData = {
        ...formData,
        apiUserId: searchObject?.apiUser,
      };
    }
    setIsLoading(false);
    // if (Number(searchObject.campaignType) === 1) {
    //   ReportService.getApiCampaignReportList(formData, paginationModel.page, paginationModel.pageSize).then((response) => {
    //     if (response.isSuccess) {
    //       setUsesData(response.data.data.rows);
    //       setCount(response?.data?.data?.count || 0);
    //       setIsLoading(false);
    //     } else {
    //       setIsLoading(false);
    //     }
    //   });
    // } else {
    //   ReportService.getSingelCampaignReportList(formData, paginationModel.page, paginationModel.pageSize).then((response) => {
    //     if (response.isSuccess) {
    //       setUsesData(response.data.data.rows);
    //       setCount(response?.data?.data?.count || 0);
    //       setIsLoading(false);
    //     } else {
    //       setIsLoading(false);
    //     }
    //   });
    // }
  };

  const getApiUserlist = (parentId: number | string) => {
    // const formData = {
    //   parentId: parentId,
    // };
    // UserService.getAllApiUserListWithoutPagination(formData).then((response) => {
    //   if (response.isSuccess) {
    //     setApiUserList([
    //       { value: "ALL", label: "All" },
    //       ...(response.data.data?.map((item: any) => ({
    //         value: item.id,
    //         label: item.user_name,
    //       })) || []),
    //     ]);
    //   } else {
    //     setApiUserList([{ value: "ALL", label: "All" }]);
    //   }
    // });
  };

  const getDownload = (searchObject: SearchInterface) => {
    // setIsDownloadLoading(true);
    // let formData;
    // formData = {
    //   fromDate: searchObject?.fromDate,
    //   toDate: searchObject?.toDate,
    //   campaignStatus: searchObject?.campaignStatus.map((item: any) => item.value),
    //   campaignType: searchObject?.messageType - 1,
    // };

    // if (Number(user.role) === 1 && !(searchObject.user.value === "All" || searchObject.user.value === "")) {
    //   formData = {
    //     ...formData,
    //     parentId: searchObject?.user.value,
    //   };
    //   if (searchObject.apiUser !== "ALL") {
    //     formData = {
    //       ...formData,
    //       apiUserId: searchObject?.apiUser,
    //     };
    //   }
    // } else if (Number(user.role) !== 1 && searchObject.apiUser !== "ALL") {
    //   formData = {
    //     ...formData,
    //     apiUserId: searchObject?.apiUser,
    //   };
    // }
    // if (Number(searchObject.campaignType) === 1) {
    //   ReportService.getApiCampaignReportList(formData, 0, count).then((response) => {
    //     if (response.isSuccess) {
    //       let downloadData = response.data.data.rows.map((item: any) => {
    //         return {
    //           ID: item?.id,
    //           "Referance ID": item?.campaign_ref_id,
    //           Creator: item?.user_name,
    //           "Campaign Type": item?.campaign_type === 0 ? "Transactional" : "Promotional",
    //           Mask: item?.mask,
    //           Status: findCampaignStatus(item?.campaign_status).status,
    //           Channel: item?.channel_name,
    //           "Executed Timestamp": item?.execution_start_time ? moment.utc(item?.execution_start_time).format("YYYY-MM-DD HH:mm:ss") : "",
    //           "Created Timestamp": item?.created_timestamp ? moment.utc(item?.created_timestamp).format("YYYY-MM-DD HH:mm:ss") : "",
    //           "Scheduled Timestamp": item?.scheduled_timestamp ? moment.utc(item?.scheduled_timestamp).format("YYYY-MM-DD HH:mm:ss") : "",
    //           "Total Target Base": item?.total_number_count,
    //           "Successful Submision": item?.total_successful_submitted_number_count,
    //           "Successful Delivery": item?.total_successful_delivered_number_count,
    //           "Campaign Cost": Number(item?.campaign_cost),
    //           Message: item?.message,
    //         };
    //       });
    //       exportToExcel(downloadData);
    //       setIsDownloadLoading(false);
    //     } else {
    //       setIsDownloadLoading(false);
    //     }
    //   });
    // } else {
    //   ReportService.getSingelCampaignReportList(formData, 0, count).then((response) => {
    //     if (response.isSuccess) {
    //       let downloadData = response.data.data.rows.map((item: any) => {
    //         return {
    //           ID: item?.id,
    //           "Referance ID": item?.campaign_ref_id,
    //           Creator: item?.user_name,
    //           "Campaign Type": item?.campaign_type === 0 ? "Transactional" : "Promotional",
    //           Mask: item?.mask,
    //           Status: findCampaignStatus(item?.campaign_status).status,
    //           "Executed Timestamp": item?.execution_start_time ? moment.utc(item?.execution_start_time).format("YYYY-MM-DD HH:mm:ss") : "",
    //           "Created Timestamp": item?.created_timestamp ? moment.utc(item?.created_timestamp).format("YYYY-MM-DD HH:mm:ss") : "",
    //           "Completed Timestamp": item?.completed_timestamp ? moment.utc(item?.completed_timestamp).format("YYYY-MM-DD HH:mm:ss") : "",
    //           "Scheduled Timestamp": item?.scheduled_timestamp ? moment.utc(item?.scheduled_timestamp).format("YYYY-MM-DD HH:mm:ss") : "",
    //           Receiver: formatMobile(item?.numb_tbl_msisdn),
    //           "Total Target Base": item?.total_number_count,
    //           "Successful Submision": item?.total_successful_submitted_number_count,
    //           "Successful Delivery": item?.total_successful_delivered_number_count,
    //           "Campaign Cost": item?.campaign_cost,
    //           Message: item?.message,
    //         };
    //       });
    //       exportToExcel(downloadData);
    //       setIsDownloadLoading(false);
    //     } else {
    //       setIsDownloadLoading(false);
    //     }
    //   });
    // }
  };

  const exportToExcel = async (data: any[]) => {
    const fileExcel = ".xlsx";
    const fileCsv = ".csv";
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, "api_campaign_report" + fileExcel);
    // XLSX.writeFile(wb, 'campaign_report' + fileCsv);
  };

  return (
    <Grid container justifyContent="center" spacing={2}>
      <Grid item xs={11.9}>
        <Formik
          initialValues={{
            fromDate: state?.search?.fromDate ? dayjs(state?.search?.fromDate) : dayjs().subtract(30, "days"),
            toDate: state?.search?.toDate ? dayjs(state?.search?.toDate).subtract(1, "day") : dayjs(),
            campaignStatus: state?.search?.campaignStatus || [],
            messageType: Number(state?.search?.messageType) || 3,
            campaignType: Number(state?.search?.campaignType) || 0,
            user: state?.search?.user || { value: "All", label: "All" },
            apiUser: state?.search?.apiUser || "ALL",
          }}
          validationSchema={Yup.object().shape({
            fromDate: Yup.string().notRequired(),
            toDate: Yup.string().notRequired(),
            campaignStatus: Yup.array().notRequired(),
            messageType: Yup.number().required("Message type is required"),
            campaignType: Yup.number().required("Message type is required"),
            user: Yup.object().notRequired().typeError("Select a parent user from the list"),
            apiUser: Yup.string().notRequired(),
          })}
          onSubmit={(values: SearchInterface, { setSubmitting }) => {
            let fromDate: any = values.fromDate;
            let toDate: any = values.toDate;
            setSearch({
              ...values,
              fromDate: fromDate.format("YYYY-MM-DD"),
              toDate: toDate.add(1, "day").format("YYYY-MM-DD"),
            });
            setPaginationModel({ ...paginationModel, page: 0 });
            // fetchData({
            //   ...values,
            //   fromDate: fromDate.format("YYYY-MM-DD"),
            //   toDate: toDate.add(1, "day").format("YYYY-MM-DD"),
            // });
          }}
        >
          {({ values, setFieldValue }) => (
            <Form>
              <Grid container columnSpacing={1}>
                <Grid item lg={5} md={6} xs={12}>
                  <RadioGroupWrapper name="campaignType" label="Campaign Type" radioGroup={CAMPAIGN_TYPE} disabled={false} />
                </Grid>
                <Grid item lg={5} md={6} xs={12}>
                  <RadioGroupWrapper name="messageType" label="Message Type" radioGroup={MESSAGE_TYPE} disabled={false} />
                </Grid>
                <Grid item lg={2} md={0} xs={12} />
                <Grid item lg={2.2} md={3} sm={4} xs={6} xl={2}>
                  <DateTimePicker name="fromDate" label="From Date" placeholder="From Date" maxDate={values.toDate} />
                </Grid>
                <Grid item lg={2.2} md={3} sm={4} xs={6} xl={2}>
                  <DateTimePicker name="toDate" label="To Date" placeholder="To Date" minDate={values.fromDate} />
                </Grid>
                <Grid item lg={2.6} md={4} sm={4} xs={12} xl={2}>
                  <MultipleSelectCheckmarksWrapper name="campaignStatus" label="Select Campaign Status" options={STATUS} />
                </Grid>
                {user.role === "1" && (
                  <Grid item lg={2.5} md={3} sm={4} xs={12} xl={2}>
                    {/* <AutoCompleteSearch 
                      // sx={{ mt: 1 }}
                      disabled={false}
                      freeSolo
                      name={"user"}
                      label={"Parent User"}
                      data={values}
                      fetchData={async (value: any, data: any) => {
                        try {
                          let searchData: {
                            status: number | null;
                            userName: string;
                          };

                          if (typeof data.user === "object" && value.value === data.user?.label && typeof data.user?.value === "number") {
                            getApiUserlist(data.user?.value);
                          } else if (value.value === "" || value.value === "All") {
                            setApiUserList([{ value: "ALL", label: "All" }]);
                            setFieldValue("apiUser", "ALL");
                            return { isSuccess: true, data: [] };
                          } else {
                            setApiUserList([{ value: "ALL", label: "All" }]);
                            setFieldValue("apiUser", "ALL");
                            searchData = {
                              status: 1,
                              userName: String(value?.value),
                            };
                            const response = await UserService.getAllParentListWithoutPagination(searchData);
                            if (response.isSuccess) {
                              const parents = [
                                { label: "All", value: "All" },
                                ...response.data?.data?.map((e: any) => ({
                                  label: e.userName,
                                  value: e.id,
                                })),
                              ];
                              return { isSuccess: true, data: parents };
                            } else {
                              return { isSuccess: false, data: [{ label: "All", value: "All" }] };
                            }
                          }
                        } catch (error) {
                          return { isSuccess: false, data: [{ label: "All", value: "All" }] };
                        }
                      }}
                    /> */}
                  </Grid>
                )}
                <Grid item lg={2.5} md={3} sm={4} xs={12} xl={2}>
                  <SelectWrapper
                    label="Child User"
                    name="apiUser"
                    options={apiUserList}
                    // disabled={apiUserList.length === 1}
                    customHandleChange={() => {}}
                  />
                </Grid>
                <Grid item lg={5} md={4} sm={4} xs={12} xl={2}>
                  <Button color="primary" variant="contained" sx={{ ...theme.typography.customInput }} type="submit">
                    View
                  </Button>
                  <Button
                    color="primary"
                    variant="contained"
                    sx={{ ...theme.typography.customInput, ml: 1 }}
                    type="button"
                    disabled={isDownloadLoading || usesData.length === 0}
                    startIcon={isDownloadLoading ? <CircularProgress color="inherit" sx={{ mr: 1 }} size={20} /> : <DownloadIcon />}
                    onClick={() => {
                      getDownload(search);
                    }}
                  >
                    Export
                  </Button>
                </Grid>
              </Grid>
            </Form>
          )}
        </Formik>
      </Grid>
      <Grid item sm={11.9} xs={11.9}>
        <Box sx={{ minHeight: 400, width: "100%", mt: 1 }}>
          <DataGrid
            autoHeight={true}
            columns={columns}
            loading={isLoading}
            rows={usesData}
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
              cursor: Number(search.campaignType) === 1 ? "pointer" : "default",
            }}
            pagination
            getRowId={(row) => row.id}
            paginationMode="server"
            rowCount={count}
            onCellClick={(params) => {
              if (params.field === "action") return;
              if (Number(search.campaignType) === 1) {
                navigate(`/reports/api-report/1/${params.row.id}`, {
                  state: {
                    paginationModel: paginationModel,
                    search: search,
                    data: params.row,
                    value: value,
                  },
                });
              }
            }}
            disableRowSelectionOnClick
            pageSizeOptions={[10, 25, 50]}
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
          />
        </Box>
      </Grid>
      <Dialog
        open={open}
        onClose={() => {
          setOpen(false);
        }}
      >
        <DialogTitle>
          <Typography fontWeight={"bold"}>Message Content ...</Typography>
        </DialogTitle>
        <DialogContent>
          <DialogContentText>{messageContent}</DialogContentText>
        </DialogContent>
      </Dialog>
    </Grid>
  );
}

export default CampaignUses;
