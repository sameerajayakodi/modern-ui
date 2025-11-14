import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import ScheduleIcon from "@mui/icons-material/Schedule";
import SearchIcon from "@mui/icons-material/Search";
import SortIcon from "@mui/icons-material/Sort";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  InputAdornment,
  LinearProgress,
  TextField,
  Typography,
} from "@mui/material";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { SET_BREADCRUMBS, SET_PAGEHEADER } from "../../redux/actions/actions";

interface ResponseData {
  id: string;
  name: string;
  email: string;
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
  const [dateRange] = useState("14 Feb 25 - 25 Feb 25");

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

  // Mock data for responses
  const responseData = useMemo<ResponseData[]>(
    () => [
      {
        id: "1",
        name: "John Smith",
        email: "john.smith@email.com",
        mobile: "077-3234685",
        submissionDate: "Jan 20, 2024 20:00",
        completion: 100,
        status: "Completed",
        timeSpent: "12min 25sec",
        device: "Desktop",
      },
      {
        id: "2",
        name: "Sarah Johnson",
        email: "Sarah.Johnson@email.com",
        mobile: "076-5623514",
        submissionDate: "Jan 20, 2024 14:45",
        completion: 5,
        status: "Partial",
        timeSpent: "6min 21sec",
        device: "Mobile",
      },
      {
        id: "3",
        name: "Mike Chen",
        email: "Mike.Chen@email.com",
        mobile: "076-5232141",
        submissionDate: "Jan 19, 2024 22:15",
        completion: 12,
        status: "Partial",
        timeSpent: "15min 55sec",
        device: "Desktop",
      },
      {
        id: "4",
        name: "Emily Davis",
        email: "Emily.Davis@email.com",
        mobile: "074-2012013",
        submissionDate: "Jan 19, 2024 16:50",
        completion: 50,
        status: "Partial",
        timeSpent: "16min 26sec",
        device: "Mobile",
      },
      {
        id: "5",
        name: "David Wilson",
        email: "David.Wilson@email.com",
        mobile: "071-8563247",
        submissionDate: "Jan 18, 2024 18:30",
        completion: 100,
        status: "Completed",
        timeSpent: "26min 22sec",
        device: "Desktop",
      },
    ],
    []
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

  const getStatusConfig = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
        return {
          color: "#4CAF50",
          bgColor: "#E8F5E9",
          icon: <CheckCircleOutlineIcon sx={{ fontSize: 14, mr: 0.5 }} />,
        };
      case "partial":
        return {
          color: "#FF9800",
          bgColor: "#FFF3E0",
          icon: <ScheduleIcon sx={{ fontSize: 14, mr: 0.5 }} />,
        };
      default:
        return {
          color: "#666",
          bgColor: "#f5f5f5",
          icon: null,
        };
    }
  };

  const columns: GridColDef[] = [
    {
      field: "name",
      headerName: "Name",
      flex: 2,
      minWidth: 200,
      renderCell: (params: GridRenderCellParams) => (
        <Box>
          <Typography variant="body2" fontWeight={500}>
            {params.value}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontSize: "0.75rem" }}
          >
            {params.row.email}
          </Typography>
        </Box>
      ),
    },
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
      minWidth: 180,
      type: "dateTime",
      valueGetter: (params) => new Date(params.value as string),
      renderCell: (params: GridRenderCellParams) => (
        <Typography variant="body2" color="text.secondary">
          {params.row.submissionDate}
        </Typography>
      ),
    },
    {
      field: "completion",
      headerName: "Completion %",
      flex: 1,
      minWidth: 160,
      type: "number",
      renderCell: (params: GridRenderCellParams) => (
        <Box display="flex" alignItems="center" gap={1.5}>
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
      headerName: "Device",
      flex: 1,
      minWidth: 120,
    },
    {
      field: "actions",
      headerName: "Actions",
      flex: 0.8,
      minWidth: 120,
      sortable: false,
      filterable: false,
      renderCell: () => (
        <Box display="flex" gap={0.5} justifyContent="center">
          <IconButton size="small" sx={{ color: "text.secondary" }}>
            <VisibilityOutlinedIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" sx={{ color: "text.secondary" }}>
            <FileDownloadOutlinedIcon fontSize="small" />
          </IconButton>
        </Box>
      ),
    },
  ];

  const filteredRows = useMemo(
    () =>
      responseData.filter(
        (row) =>
          row.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          row.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          row.mobile.includes(searchTerm)
      ),
    [responseData, searchTerm]
  );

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
              placeholder="Search"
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
            <Box display="flex" gap={1}>
              <Button
                variant="outlined"
                startIcon={<CalendarTodayOutlinedIcon />}
                sx={{
                  textTransform: "none",
                  borderColor: "#e0e0e0",
                  color: "text.primary",
                  "&:hover": {
                    borderColor: "#bdbdbd",
                  },
                }}
              >
                {dateRange}
              </Button>
              <Button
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
              </Button>
            </Box>
          </Box>

          {/* Responses DataGrid */}
          <Box sx={{ width: "100%", height: 560 }}>
            <DataGrid
              rows={filteredRows}
              columns={columns}
              initialState={{
                pagination: {
                  paginationModel: { pageSize: 10 },
                },
                sorting: {
                  sortModel: [{ field: "submissionDate", sort: "desc" }],
                },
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
    </Box>
  );
}

export default QuestionnaireDetail;
