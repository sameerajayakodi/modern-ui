import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CodeIcon from "@mui/icons-material/Code";
import ComputerIcon from "@mui/icons-material/Computer";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import PhoneAndroidIcon from "@mui/icons-material/PhoneAndroid";
import ScheduleIcon from "@mui/icons-material/Schedule";
import SearchIcon from "@mui/icons-material/Search";
import SmsIcon from "@mui/icons-material/Sms";
import SortIcon from "@mui/icons-material/Sort";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  LinearProgress,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { Dayjs } from "dayjs";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { SET_BREADCRUMBS, SET_PAGEHEADER } from "../../redux/actions/actions";
import {
  getQuestionnaireResponses,
  QuestionnaireResponseItem,
} from "../../assets/_services/questionnaire-service";

interface ResponseData {
  id: string;
  mobile: string;
  submissionDate: string;
  completion: number;
  status: string;
  timeSpent: string;
  device: string;
}

interface QuestionnaireDetailProps {
  questionnaireData?: {
    id: string;
    name: string;
    questionnaireId: string;
    description?: string;
  };
}

function QuestionnaireDetail({ questionnaireData }: QuestionnaireDetailProps) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState<Dayjs | null>(null);
  const [endDate, setEndDate] = useState<Dayjs | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [loading, setLoading] = useState(false);
  const [responses, setResponses] = useState<QuestionnaireResponseItem[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
  });
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedResponse, setSelectedResponse] = useState<ResponseData | null>(null);

  const locationQuestionnaire = useMemo(() => {
    const state = location.state as {
      questionnaire?: QuestionnaireDetailProps["questionnaireData"];
    } | null;
    return state?.questionnaire ?? null;
  }, [location.state]);

  const questionnaire = useMemo(
    () =>
      questionnaireData ||
      locationQuestionnaire || {
        id: "1",
        name: "Customer Satisfaction Survey",
        questionnaireId: "QAD5632",
        description:
          "A personalized survey to know your desired technological world",
      },
    [questionnaireData, locationQuestionnaire]
  );

  // Fetch responses from API
  useEffect(() => {
    if (!questionnaire?.id) return;

    const fetchResponses = async () => {
      setLoading(true);
      try {
        const filters: any = {
          page: pagination.page,
          limit: pagination.pageSize,
        };

        if (searchTerm.trim()) {
          filters.search = searchTerm.trim();
        }

        if (statusFilter !== "all") {
          filters.status = statusFilter;
        }

        if (startDate) {
          filters.start_date = startDate.toISOString();
        }

        if (endDate) {
          filters.end_date = endDate.toISOString();
        }

        const response = await getQuestionnaireResponses(
          questionnaire.id,
          filters
        );

        if (response.isSuccess && response.data) {
          setResponses(response.data.data.responses);
          setPagination((prev) => ({
            ...prev,
            total: response.data!.data.pagination.total_count,
          }));
        }
      } catch (error) {
        console.error("Error fetching responses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchResponses();
  }, [
    questionnaire?.id,
    searchTerm,
    statusFilter,
    startDate,
    endDate,
    pagination.page,
    pagination.pageSize,
  ]);

  // Helper function to map API status to display status
  const getStatusLabel = (apiStatus: string): string => {
    const statusMap: Record<string, string> = {
      COMPLETED: "Completed",
      IN_PROGRESS: "In Progress",
      TERMINATED: "Terminated",
      OPTED_OUT: "Opted Out",
    };
    return statusMap[apiStatus] || apiStatus;
  };

  // Convert API responses to table format
  const tableData = useMemo<ResponseData[]>(
    () =>
      responses.map((r) => ({
        id: r.response_id,
        mobile: r.mobile_number,
        submissionDate: r.submission_date,
        completion: r.completion_percentage,
        status: getStatusLabel(r.status),
        timeSpent: r.time_spent_formatted,
        device: r.response_medium,
      })),
    [responses]
  );

  useEffect(() => {
    dispatch({
      type: SET_BREADCRUMBS,
      payload: [
        { name: "Home", path: "/", bold: true, state: null },
        {
          name: "View Reports",
          path: "/reports/home",
          bold: false,
          state: null,
        },
        {
          name: questionnaire.name,
          path: null,
          bold: false,
          state: null,
        },
      ],
    });
    dispatch({
      type: SET_PAGEHEADER,
      payload: questionnaire.name,
    });
  }, [dispatch, questionnaire]);

  const handleBack = () => {
    navigate("/reports/home");
  };

  const handleViewResponse = (responseData: ResponseData) => {
    setSelectedResponse(responseData);
    setViewDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setViewDialogOpen(false);
    setSelectedResponse(null);
  };

  // Dummy questionnaire template with answers
  const getDummyQuestionnaireWithAnswers = (responseData: ResponseData | null) => {
    return {
      title: "Customer Satisfaction Survey 2024",
      sections: [
        {
          sectionTitle: "Personal Information",
          questions: [
            {
              question: "What is your age group?",
              type: "multiple_choice",
              answer: "25-34 years",
            },
            {
              question: "What is your gender?",
              type: "multiple_choice",
              answer: "Male",
            },
            {
              question: "Which city do you live in?",
              type: "text",
              answer: "Colombo",
            },
          ],
        },
        {
          sectionTitle: "Product Experience",
          questions: [
            {
              question: "How satisfied are you with our product?",
              type: "rating",
              answer: "4 out of 5 stars",
            },
            {
              question: "Which features do you use most frequently?",
              type: "multiple_select",
              answer: ["Mobile App", "Web Dashboard", "Reports"],
            },
            {
              question: "How likely are you to recommend our product to others?",
              type: "rating",
              answer: "9 out of 10",
            },
            {
              question: "What improvements would you suggest?",
              type: "text",
              answer: "Better mobile interface and faster loading times. Also would love to see more customization options.",
            },
          ],
        },
        {
          sectionTitle: "Service Quality",
          questions: [
            {
              question: "How would you rate our customer support?",
              type: "rating",
              answer: "5 out of 5 stars",
            },
            {
              question: "Have you contacted our support team in the last 3 months?",
              type: "yes_no",
              answer: "Yes",
            },
            {
              question: "If yes, how was your experience?",
              type: "text",
              answer: "Very helpful and responsive. Resolved my issue within 24 hours.",
            },
          ],
        },
        {
          sectionTitle: "Future Preferences",
          questions: [
            {
              question: "Which new features would you like to see?",
              type: "multiple_select",
              answer: ["AI-powered insights", "Mobile notifications", "Advanced reporting"],
            },
            {
              question: "Would you be interested in beta testing new features?",
              type: "yes_no",
              answer: "Yes",
            },
            {
              question: "Any additional comments or suggestions?",
              type: "text",
              answer: "Overall great product! Looking forward to future updates.",
            },
          ],
        },
      ],
    };
  };

  const getStatusConfig = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
        return {
          color: "#4CAF50",
          bgColor: "#E8F5E9",
          icon: <CheckCircleOutlineIcon sx={{ fontSize: 14, mr: 0.5 }} />,
        };
      case "in progress":
        return {
          color: "#FF9800",
          bgColor: "#FFF3E0",
          icon: <ScheduleIcon sx={{ fontSize: 14, mr: 0.5 }} />,
        };
      case "terminated":
        return {
          color: "#f44336",
          bgColor: "#ffebee",
          icon: null,
        };
      case "opted out":
        return {
          color: "#9e9e9e",
          bgColor: "#f5f5f5",
          icon: null,
        };
      default:
        return {
          color: "#666",
          bgColor: "#f5f5f5",
          icon: null,
        };
    }
  };

  const getResponseMediumIcon = (medium: string) => {
    switch (medium?.toUpperCase()) {
      case "SMS":
        return <SmsIcon sx={{ fontSize: 18, mr: 0.5, color: "#ed6c02" }} />;
      case "WHATSAPP":
        return <WhatsAppIcon sx={{ fontSize: 18, mr: 0.5, color: "#25D366" }} />;
      case "WEB":
        return <ComputerIcon sx={{ fontSize: 18, mr: 0.5, color: "#2e7d32" }} />;
      case "SDK":
        return <CodeIcon sx={{ fontSize: 18, mr: 0.5, color: "#1976d2" }} />;
      default:
        return null;
    }
  };

  const columns: GridColDef[] = [
    // {
    //   field: "name",
    //   headerName: "Name",
    //   flex: 2,
    //   minWidth: 200,
    //   renderCell: (params: GridRenderCellParams) => (
    //     <Box>
    //       <Typography variant="body2" fontWeight={500}>
    //         {params.value}
    //       </Typography>
    //       <Typography
    //         variant="caption"
    //         color="text.secondary"
    //         sx={{ fontSize: "0.75rem" }}
    //       >
    //         {params.row.email}
    //       </Typography>
    //     </Box>
    //   ),
    // },
    {
      field: "mobile",
      headerName: "Mobile No",
      flex: 1,
      minWidth: 140,
    },
    {
      field: "submissionDate",
      headerName: "Submission Date",
      flex: 1.5,
      headerAlign: "right",
      align: "right",
      minWidth: 180,
      type: "dateTime",
      valueGetter: (params: any) => {
        try {
          const dateValue = params.value as string;
          if (!dateValue) return null;
          const date = new Date(dateValue);
          return isNaN(date.getTime()) ? null : date;
        } catch {
          return null;
        }
      },
      renderCell: (params: GridRenderCellParams) => {
        try {
          const dateStr = params.row.submissionDate;
          if (!dateStr) return <Typography variant="body2" color="text.secondary">-</Typography>;
          
          const date = new Date(dateStr);
          if (isNaN(date.getTime())) {
            return <Typography variant="body2" color="text.secondary">Invalid Date</Typography>;
          }
          
          return (
            <Typography variant="body2" color="text.secondary">
              {date.toLocaleString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </Typography>
          );
        } catch {
          return <Typography variant="body2" color="text.secondary">-</Typography>;
        }
      },
    },
    {
      field: "completion",
      headerName: "Completion %",
      flex: 1,
      headerAlign: "right",
      align: "right",
      minWidth: 160,
      type: "number",
      renderCell: (params: GridRenderCellParams) => (
        <Box display="flex" alignItems="center" justifyContent="flex-end" gap={1.5}>
          <LinearProgress
            variant="determinate"
            value={Number(params.value) || 0}
            sx={{
              width: 60,
              height: 6,
              borderRadius: 3,
              backgroundColor: "#e0e0e0",
              "& .MuiLinearProgress-bar": {
                backgroundColor: "#4CAF50",
                borderRadius: 3,
              },
            }}
          />
          <Typography variant="body2" fontWeight={500} sx={{ minWidth: 35 }}>
            {params.value}%
          </Typography>
        </Box>
      ),
    },
    {
      field: "status",
      headerName: "Status",
      headerAlign: "right",
      align: "right",
      flex: 1,
      minWidth: 140,
      renderCell: (params: GridRenderCellParams) => {
        const statusConfig = getStatusConfig(String(params.value));
        return (
          <Chip
            {...(statusConfig.icon && { icon: statusConfig.icon })}
            label={params.value as string}
            size="small"
            sx={{
              backgroundColor: statusConfig.bgColor,
              color: statusConfig.color,
              fontWeight: 500,
              fontSize: "0.75rem",
              "& .MuiChip-icon": {
                color: statusConfig.color,
              },
            }}
          />
        );
      },
    },
    {
      field: "timeSpent",
      headerName: "Time Spent",
      flex: 1,
      minWidth: 130,
    },
    {
      field: "device",
      headerName: "Response Medium",
      flex: 1,
      minWidth: 120,
      renderCell: (params: GridRenderCellParams) => (
        <Box display="flex" alignItems="center">
          {getResponseMediumIcon(String(params.value))}
          <Typography variant="body2">{params.value}</Typography>
        </Box>
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      headerAlign: "right",
      align: "right",
      flex: 0.8,
      minWidth: 120,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams) => (
        <Box display="flex" gap={0.5} justifyContent="end">
          <IconButton
            size="small"
            sx={{ color: "text.secondary" }}
            onClick={() => handleViewResponse(params.row as ResponseData)}
          >
            <VisibilityOutlinedIcon fontSize="small" />
          </IconButton>
        </Box>
      ),
    },
  ];



  return (
    <Box sx={{ p: 3 }}>
      <Card sx={{ boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
        <CardContent>
          <Button
            startIcon={<ArrowBackIcon />}
            variant="outlined"
            onClick={handleBack}
            sx={{
              mb: 2,
              textTransform: "none",
              borderColor: "#e0e0e0",
              color: "text.primary",
              "&:hover": {
                borderColor: "#bdbdbd",
              },
            }}
          >
            Back to Reports
          </Button>

          {/* Header Section */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h5" fontWeight={600} gutterBottom>
              {questionnaire.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {questionnaire.description ||
                "A personalized survey to know your desired technological world"}
            </Typography>
          </Box>

          {/* Search and Filter Bar */}
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            gap={2}
            mb={3}
            sx={{ flexWrap: { xs: "wrap", md: "nowrap" } }}
          >
            <TextField
              placeholder="Search by Mobile No"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              size="small"
              sx={{
                flex: 1,
                maxWidth: 300,
                "& .MuiOutlinedInput-root": {
                  backgroundColor: "white",
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: "text.secondary" }} />
                  </InputAdornment>
                ),
              }}
            />
            <Box display="flex" gap={2}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  label="Start Date"
                  value={startDate}
                  onChange={(newValue) => setStartDate(newValue)}
                  slotProps={{
                    textField: {
                      size: "small",
                      sx: { width: 150, backgroundColor: "white" },
                    },
                  }}
                />
                <DatePicker
                  label="End Date"
                  value={endDate}
                  onChange={(newValue) => setEndDate(newValue)}
                  slotProps={{
                    textField: {
                      size: "small",
                      sx: { width: 150, backgroundColor: "white" },
                    },
                  }}
                />
              </LocalizationProvider>
              <FormControl size="small" sx={{ minWidth: 140, backgroundColor: "white" }}>
                <InputLabel>Status</InputLabel>
                <Select
                  value={statusFilter}
                  label="Status"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="COMPLETED">Completed</MenuItem>
                  <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                  <MenuItem value="TERMINATED">Terminated</MenuItem>
                  <MenuItem value="OPTED_OUT">Opted Out</MenuItem>
                </Select>
              </FormControl>
              {/* <Button
                variant="outlined"
                startIcon={<SortIcon />}
                sx={{
                  textTransform: "none",
                  borderColor: "#e0e0e0",
                  color: "text.primary",
                  minWidth: 100,
                  "&:hover": {
                    borderColor: "#bdbdbd",
                  },
                }}
              >
                Sort By
              </Button> */}
            </Box>
          </Box>

          {/* Responses DataGrid */}
          <Box sx={{ width: "100%", height: 560 }}>
            <DataGrid
              rows={tableData}
              columns={columns}
              rowCount={pagination.total}
              loading={loading}
              paginationMode="server"
              paginationModel={{
                page: pagination.page - 1,
                pageSize: pagination.pageSize,
              }}
              onPaginationModelChange={(model) => {
                setPagination((prev) => ({
                  ...prev,
                  page: model.page + 1,
                  pageSize: model.pageSize,
                }));
              }}
              pageSizeOptions={[5, 10, 25, 50]}
              disableRowSelectionOnClick
              sx={{
                border: "none",
                "& .MuiDataGrid-cell": {
                  borderBottom: "1px solid #f0f0f0",
                },
                "& .MuiDataGrid-columnHeaders": {
                  backgroundColor: "#f8f9fa",
                  borderBottom: "2px solid #e0e0e0",
                },
                "& .MuiDataGrid-row:hover": {
                  backgroundColor: "#f3e8ff",
                },
                "& .MuiDataGrid-footerContainer": {
                  borderTop: "2px solid #e0e0e0",
                },
              }}
            />
          </Box>
        </CardContent>
      </Card>

      {/* Response View Dialog */}
      <Dialog
        open={viewDialogOpen}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
            maxHeight: "90vh",
          },
        }}
      >
        <DialogTitle sx={{ borderBottom: "1px solid #e0e0e0", pb: 2 }}>
          <Box>
            <Typography variant="h6" fontWeight={600}>
              Questionnaire Response Details
            </Typography>
            {selectedResponse && (
              <Box display="flex" gap={2} mt={1} flexWrap="wrap">
                <Typography variant="body2" color="text.secondary">
                  Mobile: <strong>{selectedResponse.mobile}</strong>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Submitted:{" "}
                  <strong>
                    {new Date(selectedResponse.submissionDate).toLocaleString(
                      "en-US",
                      {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    )}
                  </strong>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Completion: <strong>{selectedResponse.completion}%</strong>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Time Spent: <strong>{selectedResponse.timeSpent}</strong>
                </Typography>
              </Box>
            )}
          </Box>
        </DialogTitle>

        <DialogContent sx={{ p: 3 }}>
          {selectedResponse && (() => {
            const questionnaireData = getDummyQuestionnaireWithAnswers(selectedResponse);
            return (
              <Box>
                <Typography variant="h5" fontWeight={600} gutterBottom>
                  {questionnaireData.title}
                </Typography>

                {questionnaireData.sections.map((section, sectionIndex) => (
                  <Box
                    key={sectionIndex}
                    sx={{
                      mb: 4,
                      p: 2.5,
                      backgroundColor: "#f8f9fa",
                      borderRadius: 2,
                      border: "1px solid #e0e0e0",
                    }}
                  >
                    <Typography
                      variant="h6"
                      fontWeight={600}
                      gutterBottom
                      sx={{
                        color: "#1976d2",
                        mb: 2,
                        pb: 1,
                        borderBottom: "2px solid #1976d2",
                      }}
                    >
                      {section.sectionTitle}
                    </Typography>

                    {section.questions.map((q, qIndex) => (
                      <Box
                        key={qIndex}
                        sx={{
                          mb: 3,
                          p: 2,
                          backgroundColor: "white",
                          borderRadius: 1.5,
                          border: "1px solid #e0e0e0",
                        }}
                      >
                        <Typography
                          variant="body1"
                          fontWeight={500}
                          gutterBottom
                          sx={{ color: "text.primary" }}
                        >
                          Q{sectionIndex + 1}.{qIndex + 1}: {q.question}
                        </Typography>
                        <Chip
                          label={q.type.replace("_", " ").toUpperCase()}
                          size="small"
                          sx={{
                            mb: 1.5,
                            height: 20,
                            fontSize: "0.7rem",
                            backgroundColor: "#e3f2fd",
                            color: "#1976d2",
                          }}
                        />
                        <Box
                          sx={{
                            mt: 1,
                            p: 1.5,
                            backgroundColor: "#f3e8ff",
                            borderRadius: 1,
                            borderLeft: "4px solid #9c27b0",
                          }}
                        >
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 0.5, fontSize: "0.75rem" }}
                          >
                            Answer:
                          </Typography>
                          {Array.isArray(q.answer) ? (
                            <Box component="ul" sx={{ m: 0, pl: 2 }}>
                              {q.answer.map((ans, ansIndex) => (
                                <li key={ansIndex}>
                                  <Typography variant="body1" fontWeight={500}>
                                    {ans}
                                  </Typography>
                                </li>
                              ))}
                            </Box>
                          ) : (
                            <Typography variant="body1" fontWeight={500}>
                              {q.answer}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    ))}
                  </Box>
                ))}
              </Box>
            );
          })()}
        </DialogContent>

        <DialogActions sx={{ borderTop: "1px solid #e0e0e0", p: 2 }}>
          <Button
            onClick={handleCloseDialog}
            variant="outlined"
            sx={{ textTransform: "none" }}
          >
            Close
          </Button>
          <Button
            variant="contained"
            sx={{ textTransform: "none" }}
            startIcon={<FileDownloadOutlinedIcon />}
          >
            Export Response
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default QuestionnaireDetail;
