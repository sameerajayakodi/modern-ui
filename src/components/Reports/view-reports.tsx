import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import SearchIcon from "@mui/icons-material/Search";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import {
  Box,
  Button,
  ButtonGroup,
  Card,
  CardContent,
  Chip,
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
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { tableData as defaultTableData } from "../Dashboard/AdminDashboard/data/dashboardData";

interface TableRowData {
  id: string;
  name: string;
  questionnaireId: string;
  responses: number;
  completion: number;
  status: string;
  createdDate: string;
}

interface QuestionnaireTableProps {
  tableData: TableRowData[];
}

function ViewReports({ tableData: propTableData }: QuestionnaireTableProps) {
  const navigate = useNavigate();
  const tableData = propTableData || defaultTableData;
  const [period, setPeriod] = useState<"weekly" | "monthly" | "yearly">(
    "monthly"
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const statusOptions = useMemo(
    () => Array.from(new Set(tableData.map((row) => row.status))),
    [tableData]
  );

  const referenceDate = useMemo(() => {
    const timestamps = tableData
      .map((row) => new Date(row.createdDate).getTime())
      .filter((time) => !Number.isNaN(time));

    if (!timestamps.length) {
      return new Date();
    }

    return new Date(Math.max(...timestamps));
  }, [tableData]);

  const handleRowClick = (row: TableRowData) => {
    navigate("/reports/questionnaire-detail", {
      state: { questionnaire: row },
    });
  };

  const handleViewClick = (row: TableRowData) => {
    navigate("/reports/questionnaire-detail", {
      state: { questionnaire: row },
    });
  };

  const handlePeriodChange = (value: "weekly" | "monthly" | "yearly") => {
    setPeriod(value);
  };

  const columns: GridColDef[] = [
    {
      field: "name",
      headerName: "Name",
      flex: 2,
      minWidth: 220,
      renderCell: (params: GridRenderCellParams) => (
        <Typography variant="body2" fontWeight={500}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "questionnaireId",
      headerName: "Questionnaire ID",
      flex: 1,
      minWidth: 140,
    },
    {
      field: "responses",
      headerName: "Responses",
      flex: 1,
      minWidth: 120,
      type: "number",
      headerAlign: "right",
      align: "right",
      renderCell: (params: GridRenderCellParams) => (
        <Typography variant="body2" fontWeight={500}>
          {params.value}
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
              width: 70,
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
      minWidth: 130,
      renderCell: (params: GridRenderCellParams) => (
        <Chip
          label={params.value as string}
          size="small"
          sx={{
            backgroundColor: "#e8f5e9",
            color: "#4CAF50",
            fontWeight: 500,
            fontSize: "0.75rem",
          }}
        />
      ),
    },
    {
      field: "createdDate",
      headerName: "Created Date",
      flex: 1,
      minWidth: 160,
      valueGetter: (params) => new Date(params.value as string),
      renderCell: (params: GridRenderCellParams) => (
        <Typography variant="body2" color="text.secondary">
          {params.row.createdDate}
        </Typography>
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      flex: 0.7,
      minWidth: 120,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams<TableRowData>) => (
        <Box display="flex" gap={0.5} justifyContent="center">
          <IconButton
            size="small"
            sx={{ color: "text.secondary" }}
            onClick={(event) => {
              event.stopPropagation();
              handleViewClick(params.row);
            }}
          >
            <VisibilityOutlinedIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" sx={{ color: "text.secondary" }}>
            <FileDownloadOutlinedIcon fontSize="small" />
          </IconButton>
        </Box>
      ),
    },
  ];

  const filteredRows = useMemo(() => {
    const searchValue = searchTerm.trim().toLowerCase();

    return tableData.filter((row) => {
      const matchesSearch =
        !searchValue ||
        row.name.toLowerCase().includes(searchValue) ||
        row.questionnaireId.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "all" || row.status === statusFilter;

      const created = new Date(row.createdDate);
      const diffDays =
        (referenceDate.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);

      let matchesPeriod = true;
      if (period === "weekly") {
        matchesPeriod = diffDays <= 7;
      } else if (period === "monthly") {
        matchesPeriod = diffDays <= 31;
      } else if (period === "yearly") {
        matchesPeriod = diffDays <= 365;
      }

      return matchesSearch && matchesStatus && matchesPeriod;
    });
  }, [tableData, period, referenceDate, searchTerm, statusFilter]);

  return (
    <Card sx={{ boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
      <CardContent>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={3}
        >
          <Box>
            <Typography variant="h6" fontWeight="600" sx={{ mb: 0.5 }}>
              Response Trends
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Monthly response volume over time
            </Typography>
          </Box>
          <ButtonGroup variant="outlined" size="small">
            {(
              [
                { label: "Weekly", value: "weekly" },
                { label: "Monthly", value: "monthly" },
                { label: "Yearly", value: "yearly" },
              ] as const
            ).map((option) => (
              <Button
                key={option.value}
                onClick={() => handlePeriodChange(option.value)}
                sx={{
                  textTransform: "none",
                  borderColor: period === option.value ? "#8a38f5" : "#e0e0e0",
                  color: period === option.value ? "#fff" : "text.primary",
                  backgroundColor:
                    period === option.value ? "#8a38f5" : "transparent",
                  "&:hover": {
                    borderColor:
                      period === option.value ? "#7c2fd6" : "#e0e0e0",
                    backgroundColor:
                      period === option.value ? "#7c2fd6" : "#f5f5f5",
                  },
                }}
              >
                {option.label}
              </Button>
            ))}
          </ButtonGroup>
        </Box>

        <Box display="flex" flexWrap="wrap" gap={2} alignItems="center" mb={2}>
          <TextField
            size="small"
            placeholder="Search by name or ID"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            sx={{
              width: { xs: "100%", sm: 260 },
              "& .MuiOutlinedInput-root": {
                backgroundColor: "#fff",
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

          <FormControl size="small" sx={{ width: { xs: "100%", sm: 200 } }}>
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <MenuItem value="all">All Statuses</MenuItem>
              {statusOptions.map((status) => (
                <MenuItem key={status} value={status}>
                  {status}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Box sx={{ flexGrow: 1 }} />

          <Button
            variant="outlined"
            size="small"
            onClick={() => {
              setSearchTerm("");
              setStatusFilter("all");
              setPeriod("monthly");
            }}
            sx={{ textTransform: "none" }}
          >
            Reset Filters
          </Button>
        </Box>

        <Box sx={{ width: "100%", height: 560 }}>
          <DataGrid
            rows={filteredRows}
            columns={columns}
            initialState={{
              pagination: {
                paginationModel: { pageSize: 10 },
              },
              sorting: {
                sortModel: [{ field: "createdDate", sort: "desc" }],
              },
            }}
            pageSizeOptions={[5, 10, 25, 50]}
            disableRowSelectionOnClick
            onRowClick={(params) => handleRowClick(params.row)}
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
                cursor: "pointer",
              },
              "& .MuiDataGrid-footerContainer": {
                borderTop: "2px solid #e0e0e0",
              },
            }}
          />
        </Box>
      </CardContent>
    </Card>
  );
}

export default ViewReports;
