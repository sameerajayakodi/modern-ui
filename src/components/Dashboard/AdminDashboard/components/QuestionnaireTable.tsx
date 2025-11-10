import {
  Box,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  Typography,
} from "@mui/material";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";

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

function QuestionnaireTable({ tableData }: QuestionnaireTableProps) {
  const columns: GridColDef[] = [
    {
      field: "name",
      headerName: "Name",
      flex: 2,
      minWidth: 200,
    },
    {
      field: "questionnaireId",
      headerName: "Questionnaire ID",
      flex: 1,
      minWidth: 120,
    },
    {
      field: "responses",
      headerName: "Responses",
      flex: 1,
      minWidth: 100,
      type: "number",
    },
    {
      field: "completion",
      headerName: "Completion",
      flex: 1,
      minWidth: 150,
      renderCell: (params: GridRenderCellParams) => (
        <Box display="flex" alignItems="center" gap={1}>
          <LinearProgress
            variant="determinate"
            value={params.value}
            sx={{
              width: 60,
              height: 6,
              borderRadius: 3,
              backgroundColor: "#ecececff",
              "& .MuiLinearProgress-bar": {
                backgroundColor: "#4CAF50",
              },
            }}
          />
          <Typography variant="body2">{params.value}%</Typography>
        </Box>
      ),
    },
    {
      field: "status",
      headerName: "Status",
      flex: 1,
      minWidth: 100,
      renderCell: (params: GridRenderCellParams) => (
        <Chip
          label={params.value}
          size="small"
          sx={{
            backgroundColor: "#E8F5E9",
            color: "#4CAF50",
            fontWeight: 500,
          }}
        />
      ),
    },
    {
      field: "createdDate",
      headerName: "Created Date",
      flex: 1,
      minWidth: 120,
    },
  ];

  return (
    <Card sx={{ boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
      <CardContent>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={2}
        >
          <Box>
            <Typography variant="h6" fontWeight="bold">
              Response Trends
            </Typography>
            <Typography variant="caption" color="textSecondary">
              Monthly response volume over time
            </Typography>
          </Box>
        </Box>

        <Box sx={{ height: 400, width: "100%" }}>
          <DataGrid
            rows={tableData}
            columns={columns}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 5,
                },
              },
            }}
            pageSizeOptions={[5, 10, 25]}
            disableRowSelectionOnClick
            sx={{
              border: "none",
            }}
          />
        </Box>
      </CardContent>
    </Card>
  );
}

export default QuestionnaireTable;
