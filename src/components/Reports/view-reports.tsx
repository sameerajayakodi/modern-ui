import ArchiveOutlinedIcon from "@mui/icons-material/ArchiveOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import PauseCircleOutlineIcon from "@mui/icons-material/PauseCircleOutline";
import PlayCircleOutlineIcon from "@mui/icons-material/PlayCircleOutline";
import SearchIcon from "@mui/icons-material/Search";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import {
  Alert,
  Box,
  Button,
  ButtonGroup,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  LinearProgress,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Select,
  Snackbar,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getQuestionnaires,
  QuestionnaireFilters,
  QuestionnaireListItem,
  updateQuestionnaireStatus,
  getQuestionnaireById,
} from "../../assets/_services/questionnaire-service";
import { useDispatch } from "react-redux";
import {
  loadQuestionnaireData,
  Language,
  Question as ReduxQuestion,
  QuestionnaireFormData,
} from "../../redux/slices/questionnaireBuilderSlice";

interface TableRowData {
  id: string;
  name: string;
  questionnaireId: string;
  responses: number;
  completion: number;
  status: string;
  createdDate: string;
  distributionUrl?: string;
}

interface QuestionnaireTableProps {
  tableData?: TableRowData[];
}

function ViewReports({ tableData: propTableData }: QuestionnaireTableProps) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [period, setPeriod] = useState<"weekly" | "monthly" | "annually">(
    "monthly"
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "DRAFT" | "ACTIVE" | "PAUSED" | "COMPLETED" | "ARCHIVED"
  >("all");
  const [questionnaires, setQuestionnaires] = useState<QuestionnaireListItem[]>(
    []
  );
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
  });
  const [statusMenuAnchor, setStatusMenuAnchor] = useState<null | HTMLElement>(
    null
  );
  const [selectedQuestionnaire, setSelectedQuestionnaire] = useState<{
    id: string;
    status: string;
  } | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({
    open: false,
    message: "",
    severity: "success",
  });
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    newStatus: "DRAFT" | "ACTIVE" | "PAUSED" | "COMPLETED" | "ARCHIVED" | null;
    statusLabel: string;
    questionnaireId: string | null;
  }>({
    open: false,
    newStatus: null,
    statusLabel: "",
    questionnaireId: null,
  });

  // Get icon for status
  const getStatusIcon = (status: string) => {
    const icons: Record<string, JSX.Element> = {
      ACTIVE: <PlayCircleOutlineIcon fontSize="small" />,
      PAUSED: <PauseCircleOutlineIcon fontSize="small" />,
      COMPLETED: <CheckCircleOutlineIcon fontSize="small" />,
      ARCHIVED: <ArchiveOutlinedIcon fontSize="small" />,
    };
    return icons[status] || null;
  };

  // Fetch questionnaires from API
  useEffect(() => {
    fetchQuestionnaires();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period, statusFilter, searchTerm, pagination.page, pagination.pageSize]);

  const fetchQuestionnaires = async () => {
    setLoading(true);
    try {
      const filters: QuestionnaireFilters = {
        page: pagination.page,
        limit: pagination.pageSize,
      };

      if (statusFilter !== "all") {
        filters.status = statusFilter;
      }

      if (searchTerm.trim()) {
        filters.search = searchTerm.trim();
      }

      if (period) {
        filters.period = period;
      }

      const response = await getQuestionnaires(filters);

      if (response.isSuccess && response.data) {
        setQuestionnaires(response.data.data.questionnaires);
        setPagination((prev) => ({
          ...prev,
          total: response.data!.data.pagination.total_count,
        }));
      }
    } catch (error) {
      console.error("Error fetching questionnaires:", error);
    } finally {
      setLoading(false);
    }
  };

  // Convert API data to table format
  const tableData = useMemo(() => {
    return questionnaires.map((q) => ({
      id: q.questionnaire_id,
      name: q.questionnaire_name,
      questionnaireId: q.trigger_code,
      responses: q.total_responses,
      completion: q.completion_percentage,
      status: q.status,
      createdDate: new Date(q.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
      distributionUrl: q.distribution_url,
    }));
  }, [questionnaires]);

  const statusOptions = useMemo(
    () => [
      { label: "All Statuses", value: "all" },
      { label: "Draft", value: "DRAFT" },
      { label: "Active", value: "ACTIVE" },
      { label: "Paused", value: "PAUSED" },
      { label: "Completed", value: "COMPLETED" },
      { label: "Archived", value: "ARCHIVED" },
    ],
    []
  );

  // Status transition rules from backend
  const getAvailableStatusTransitions = (
    currentStatus: string
  ): Array<{ label: string; value: string }> => {
    const transitions: Record<string, string[]> = {
      DRAFT: ["ACTIVE", "ARCHIVED"],
      ACTIVE: ["PAUSED", "COMPLETED", "ARCHIVED"],
      PAUSED: ["ACTIVE", "ARCHIVED"],
      COMPLETED: ["ARCHIVED"],
      ARCHIVED: [],
    };

    const availableStatuses = transitions[currentStatus] || [];
    const statusLabels: Record<string, string> = {
      DRAFT: "Draft",
      ACTIVE: "Active",
      PAUSED: "Paused",
      COMPLETED: "Completed",
      ARCHIVED: "Archived",
    };

    return availableStatuses.map((status) => ({
      label: statusLabels[status],
      value: status,
    }));
  };

  // Get status styling
  const getStatusStyle = (status: string) => {
    const styles: Record<
      string,
      {
        backgroundColor: string;
        color: string;
        hoverBg: string;
        border: string;
      }
    > = {
      DRAFT: {
        backgroundColor: "#fff9c4",
        color: "#ff9100ff",
        hoverBg: "#fff59d",
        border: "1px solid #F9A825",
      },
      ACTIVE: {
        backgroundColor: "#e8f5e9",
        color: "#4CAF50",
        hoverBg: "#c8e6c9",
        border: "1px solid #4CAF50",
      },
      PAUSED: {
        backgroundColor: "#ffe0b2",
        color: "#ff2424ff",
        hoverBg: "#ffcc80",
        border: "1px solid #FF6F00",
      },
      COMPLETED: {
        backgroundColor: "#e3f2fd",
        color: "#0400f1ff",
        hoverBg: "#bbdefb",
        border: "1px solid #2196F3",
      },
      ARCHIVED: {
        backgroundColor: "#f5f5f5",
        color: "#757575",
        hoverBg: "#eeeeee",
        border: "1px solid #757575",
      },
    };

    return (
      styles[status] || {
        backgroundColor: "#f5f5f5",
        color: "#9e9e9e",
        hoverBg: "#f5f5f5",
        border: "1px solid #9e9e9e",
      }
    );
  };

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

  const handlePeriodChange = (value: "weekly" | "monthly" | "annually") => {
    setPeriod(value);
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(
      value as "all" | "DRAFT" | "ACTIVE" | "PAUSED" | "COMPLETED" | "ARCHIVED"
    );
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setPeriod("monthly");
    setPagination({ page: 1, pageSize: 10, total: 0 });
  };

  const handleStatusClick = (
    event: React.MouseEvent<HTMLElement>,
    questionnaireId: string,
    currentStatus: string
  ) => {
    event.stopPropagation();
    setSelectedQuestionnaire({ id: questionnaireId, status: currentStatus });
    setStatusMenuAnchor(event.currentTarget);
  };

  const handleStatusMenuClose = () => {
    setStatusMenuAnchor(null);
    setSelectedQuestionnaire(null);
  };

  const handleSnackbarClose = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const handleCopyLink = async (distributionUrl: string | undefined) => {
    if (!distributionUrl) {
      setSnackbar({
        open: true,
        message: "No distribution link available for this questionnaire",
        severity: "error",
      });
      return;
    }

    try {
      await navigator.clipboard.writeText(distributionUrl);
      setSnackbar({
        open: true,
        message: "Questionnaire link copied to clipboard!",
        severity: "success",
      });
    } catch (error) {
      console.error("Failed to copy link:", error);
      setSnackbar({
        open: true,
        message: "Failed to copy link. Please try again.",
        severity: "error",
      });
    }
  };

  const handleStatusUpdate = async (
    newStatus: "DRAFT" | "ACTIVE" | "PAUSED" | "COMPLETED" | "ARCHIVED"
  ) => {
    if (!selectedQuestionnaire) return;

    // Get status label
    const statusLabels: Record<string, string> = {
      DRAFT: "Draft",
      ACTIVE: "Active",
      PAUSED: "Paused",
      COMPLETED: "Completed",
      ARCHIVED: "Archived",
    };

    // Show confirmation dialog
    setConfirmDialog({
      open: true,
      newStatus: newStatus,
      statusLabel: statusLabels[newStatus],
      questionnaireId: selectedQuestionnaire.id,
    });
    handleStatusMenuClose();
  };

  const confirmStatusUpdate = async () => {
    if (!confirmDialog.questionnaireId || !confirmDialog.newStatus) return;

    // Store the status before clearing the dialog
    const statusToUpdate = confirmDialog.newStatus;
    const questionnaireId = confirmDialog.questionnaireId;

    setUpdatingStatus(questionnaireId);
    setConfirmDialog({ open: false, newStatus: null, statusLabel: "", questionnaireId: null });

    try {
      const response = await updateQuestionnaireStatus(
        questionnaireId,
        statusToUpdate
      );

      if (response.isSuccess && response.data) {
        // Update the local state immediately for better UX
        setQuestionnaires((prev) =>
          prev.map((q) =>
            q.questionnaire_id === questionnaireId
              ? { ...q, status: statusToUpdate }
              : q
          )
        );

        // Show success message from the response
        setSnackbar({
          open: true,
          message:
            response.data.comment ||
            `Questionnaire status updated to ${statusToUpdate}`,
          severity: "success",
        });

        setSelectedQuestionnaire(null);
        // Optionally refresh from server
        // fetchQuestionnaires();
      } else {
        console.error("Failed to update status:", response.error);
        setSnackbar({
          open: true,
          message: response.error || "Failed to update status",
          severity: "error",
        });
      }
    } catch (error) {
      console.error("Error updating status:", error);
      setSnackbar({
        open: true,
        message: "An error occurred while updating the status",
        severity: "error",
      });
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleCancelConfirmation = () => {
    setConfirmDialog({ open: false, newStatus: null, statusLabel: "", questionnaireId: null });
    setSelectedQuestionnaire(null);
  };

  const handleEditClick = async (id: string) => {
    setUpdatingStatus(id);
    try {
      const response = await getQuestionnaireById(id);
      if (response.isSuccess && response.data) {
        const apiData = response.data.data;

        // Helper to map API language codes to Enum
        const mapLangCodeToEnum = (code: string): Language => {
          switch (code) {
            case "en": return Language.ENGLISH;
            case "si": return Language.SINHALA;
            case "ta": return Language.TAMIL;
            default: return Language.ENGLISH;
          }
        };

        // Helper to map API question types to Redux types
        const mapApiTypeToRedux = (type: string): string => {
          const typeMap: Record<string, string> = {
            "TEXT_FIELD": "text",
            "RADIO": "radio",
            "DROPDOWN": "dropdown",
            "CHECKBOX": "checkboxes",
            "DATE_PICKER": "date",
            "TIME_PICKER": "time",
            "NUMBER": "number",
            "CONSENT": "consent",
          };
          return typeMap[type] || "text";
        };

        // Map supported languages
        const supportedLanguages = (apiData.supported_languages || []).map(mapLangCodeToEnum);

        // Map questions
        const questions: ReduxQuestion[] = (apiData.questions || []).map((q: any) => ({
          id: q.identifier || `q_${Date.now()}_${Math.random()}`,
          questionIdentifier: q.identifier,
          questionType: mapApiTypeToRedux(q.question_type),
          questionTitle: {
            english: q.question_text?.en || "",
            sinhala: q.question_text?.si || "",
            tamil: q.question_text?.ta || "",
          },
          isRequired: q.is_required,
          createdAt: Date.now(),
          answerOptions: (q.options || []).map((opt: any) => ({
            text: {
              english: opt.option_text?.en || "",
              sinhala: opt.option_text?.si || "",
              tamil: opt.option_text?.ta || "",
            },
            code: opt.value,
          })),
        }));

        // Map form data
        const formData: QuestionnaireFormData = {
          questionnaireName: apiData.questionnaire_name || "",
          distributionMediums: Array.isArray(apiData.distribution_mediums) 
            ? apiData.distribution_mediums 
            : typeof apiData.distribution_mediums === 'string' 
              ? [apiData.distribution_mediums] // Handle if string
              : [],
          template: (apiData.template_id === "68c29669868c9c2693fb91a2" ? "template01" : apiData.template_id) || "template01",
          surveyTitle: {
            en: apiData.survey_title?.en || "",
            si: apiData.survey_title?.si || "",
            ta: apiData.survey_title?.ta || "",
          },
          description: {
            en: apiData.description?.en || "",
            si: apiData.description?.si || "",
            ta: apiData.description?.ta || "",
          },
          supportedLanguages,
          questions,
        };

        dispatch(loadQuestionnaireData({
          formData,
          activeLanguage: Language.ENGLISH,
          hasUnsavedChanges: false,
          lastSaved: Date.now(),
          isAutoSaving: false,
          draftId: id,
          editingId: id,
        }));

        navigate("/questionnaires/new-questionnaire", { state: { isEditing: true } });
      } else {
        setSnackbar({
          open: true,
          message: response.error || "Failed to load questionnaire details",
          severity: "error",
        });
      }
    } catch (error) {
      console.error("Error loading questionnaire:", error);
      setSnackbar({
        open: true,
        message: "Error loading questionnaire details",
        severity: "error",
      });
    } finally {
      setUpdatingStatus(null);
    }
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
      headerName: "Trigger Code",
      flex: 1,
      minWidth: 140,
      headerAlign: "right",
      align: "right",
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
      headerAlign: "center",
      align: "center",
      type: "number",
      renderCell: (params: GridRenderCellParams) => (
        <Box
          display="flex"
          flexDirection="row"
          alignItems="center"
          justifyContent="center"
          gap={1}
          sx={{ width: "100%", py: 0.5 }}
        >
          <LinearProgress
            variant="determinate"
            value={Number(params.value) || 0}
            sx={{
              width: "100%",
              maxWidth: 100,
              height: 8,
              borderRadius: 4,
              backgroundColor: "#e0e0e0",
              "& .MuiLinearProgress-bar": {
                backgroundColor: "#4CAF50",
                borderRadius: 4,
              },
            }}
          />
          <Typography
            variant="body2"
            fontWeight={600}
            sx={{
              color: "text.primary",
              fontSize: "0.75rem",
              textAlign: "center",
              minWidth: 35,
            }}
          >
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
      minWidth: 150,
      renderCell: (params: GridRenderCellParams) => {
        const statusStyle = getStatusStyle(params.value as string);
        const hasTransitions =
          getAvailableStatusTransitions(params.value as string).length > 0;

        return (
          <Tooltip
            title={
              hasTransitions ? "Click to change status" : "No actions available"
            }
            arrow
            placement="top"
          >
            <Box
              onClick={(event) => {
                if (hasTransitions && updatingStatus !== params.row.id) {
                  handleStatusClick(
                    event,
                    params.row.id,
                    params.value as string
                  );
                }
              }}
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.5,
                cursor: hasTransitions && updatingStatus !== params.row.id ? "pointer" : "default",
                padding: "4px 8px",
                borderRadius: "16px",
                backgroundColor: statusStyle.backgroundColor,
                border: statusStyle.border,
                transition: "all 0.2s ease-in-out",
                "&:hover": {
                  backgroundColor: hasTransitions && updatingStatus !== params.row.id
                    ? statusStyle.hoverBg
                    : statusStyle.backgroundColor,
                },
                minWidth: 80,
                justifyContent: "center",
              }}
            >
              {updatingStatus === params.row.id ? (
                <CircularProgress size={16} sx={{ color: statusStyle.color }} />
              ) : (
                <>
                  <Typography
                    variant="body2"
                    sx={{
                      color: statusStyle.color,
                      fontWeight: 600,
                      fontSize: "0.75rem",
                      textTransform: "capitalize",
                    }}
                  >
                    {params.value as string}
                  </Typography>
                  {hasTransitions && (
                    <ExpandMoreIcon
                      sx={{
                        fontSize: "16px",
                        color: statusStyle.color,
                      }}
                    />
                  )}
                </>
              )}
            </Box>
          </Tooltip>
        );
      },
    },
    {
      field: "createdDate",
      headerName: "Created Date",
      headerAlign: "right",
      align: "right",
      flex: 1,
      minWidth: 160,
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
      headerAlign: "right",
      align: "right",
      minWidth: 120,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams<TableRowData>) => (
        <Box display="flex" gap={0.5} justifyContent="center">
         
         
          <Tooltip 
            title={
              params.row.distributionUrl 
                ? "Copy Questionnaire Link" 
                : "No link available"
            } 
            arrow 
            placement="top"
          >
            <span>
              <IconButton
                size="small"
                sx={{ 
                  color: params.row.distributionUrl ? "primary.main" : "text.disabled",
                  "&:hover": {
                    color: params.row.distributionUrl ? "primary.dark" : "text.disabled",
                  },
                }}
                onClick={(event) => {
                  event.stopPropagation();
                  handleCopyLink(params.row.distributionUrl);
                }}
                disabled={!params.row.distributionUrl}
              >
                <ContentCopyOutlinedIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
           <Tooltip title="View Details" arrow placement="top">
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
          </Tooltip>
           {params.row.status === "DRAFT" && (
            <Tooltip title="Edit Questionnaire" arrow placement="top">
              <IconButton
                size="small"
                sx={{ color: "text.secondary" }}
                onClick={(event) => {
                  event.stopPropagation();
                  handleEditClick(params.row.id);
                }}
              >
                <EditOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      ),
    },
  ];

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
              Questionnaire Reports
            </Typography>
            <Typography variant="body2" color="text.secondary">
              View and analyze questionnaire responses
            </Typography>
          </Box>
          <ButtonGroup variant="outlined" size="small">
            {[
              { label: "Weekly", value: "weekly" as const },
              { label: "Monthly", value: "monthly" as const },
              { label: "Annually", value: "annually" as const },
            ].map((option) => (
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
            placeholder="Search by name or trigger code"
            value={searchTerm}
            onChange={(event) => handleSearchChange(event.target.value)}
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
              onChange={(event) => handleStatusChange(event.target.value)}
            >
              {statusOptions.map((status) => (
                <MenuItem key={status.value} value={status.value}>
                  {status.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Box sx={{ flexGrow: 1 }} />

          <Button
            variant="outlined"
            size="small"
            onClick={handleResetFilters}
            sx={{ textTransform: "none" }}
          >
            Reset Filters
          </Button>
        </Box>

        <Box sx={{ width: "100%", height: 560, position: "relative" }}>
          {loading && (
            <Box
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "rgba(255, 255, 255, 0.7)",
                zIndex: 1,
              }}
            >
              <CircularProgress />
            </Box>
          )}
          <DataGrid
            rows={tableData}
            columns={columns}
            rowCount={pagination.total}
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

      <Menu
        anchorEl={statusMenuAnchor}
        open={Boolean(statusMenuAnchor)}
        onClose={handleStatusMenuClose}
        PaperProps={{
          elevation: 3,
          sx: {
            minWidth: 200,
            mt: 1,
            borderRadius: 2,
            "& .MuiMenuItem-root": {
              py: 1.5,
              px: 2,
              borderRadius: 1,
              mx: 0.5,
              my: 0.25,
            },
          },
        }}
      >
        {updatingStatus ? (
          <MenuItem disabled>
            <ListItemIcon>
              <CircularProgress size={20} />
            </ListItemIcon>
            <ListItemText>Updating...</ListItemText>
          </MenuItem>
        ) : (
          selectedQuestionnaire &&
          getAvailableStatusTransitions(selectedQuestionnaire.status).map(
            (transition) => (
              <MenuItem
                key={transition.value}
                onClick={() =>
                  handleStatusUpdate(
                    transition.value as
                      | "DRAFT"
                      | "ACTIVE"
                      | "PAUSED"
                      | "COMPLETED"
                      | "ARCHIVED"
                  )
                }
                sx={{
                  "&:hover": {
                    backgroundColor: getStatusStyle(transition.value).hoverBg,
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 30 }}>
                  {getStatusIcon(transition.value)}
                </ListItemIcon>
                <ListItemText>{transition.label}</ListItemText>
              </MenuItem>
            )
          )
        )}
      </Menu>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmDialog.open}
        onClose={handleCancelConfirmation}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 4,
            px: 3,
            py: 2,
          },
        }}
      >
        <Box sx={{ textAlign: "center", pt: 4, pb: 2 }}>
          {/* Icon Circle */}
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: "50%",
              border: "4px solid #8a38f5",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 24px",
              backgroundColor: "#f3e8ff",
            }}
          >
            <Typography
              sx={{
                fontSize: "48px",
                fontWeight: 300,
                color: "#8a38f5",
                lineHeight: 1,
              }}
            >
              ?
            </Typography>
          </Box>

          {/* Title */}
          <Typography
            variant="h5"
            fontWeight={600}
            gutterBottom
            sx={{ color: "#1f2937", mb: 2 }}
          >
            Are you sure?
          </Typography>

          {/* Description */}
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ 
              mb: 3, 
              px: 2,
              lineHeight: 1.6,
              fontSize: "0.95rem"
            }}
          >
            Do you really want to change the status from{" "}
            <Box
              component="span"
              sx={{
                fontWeight: 600,
                color: getStatusStyle(selectedQuestionnaire?.status || "").color,
              }}
            >
              {selectedQuestionnaire?.status}
            </Box>
            {" "}to{" "}
            <Box
              component="span"
              sx={{
                fontWeight: 600,
                color: getStatusStyle(confirmDialog.newStatus || "").color,
              }}
            >
              {confirmDialog.statusLabel}
            </Box>
            ? This action will update the questionnaire status.
          </Typography>
        </Box>

        {/* Actions */}
        <DialogActions 
          sx={{ 
            px: 3, 
            pb: 3, 
            pt: 0, 
            gap: 2,
            justifyContent: "center"
          }}
        >
          <Button
            variant="contained"
            onClick={handleCancelConfirmation}
            disabled={!!updatingStatus}
            sx={{
              borderRadius: 1.5,
              textTransform: "none",
              px: 4,
              py: 1.25,
              fontSize: "0.95rem",
              fontWeight: 500,
              backgroundColor: "#9ca3af",
              color: "#fff",
              minWidth: 110,
              "&:hover": {
                backgroundColor: "#6b7280",
              },
              "&:disabled": {
                backgroundColor: "#d1d5db",
                color: "#9ca3af",
              },
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={confirmStatusUpdate}
            disabled={!!updatingStatus}
            startIcon={
              updatingStatus ? (
                <CircularProgress size={18} color="inherit" />
              ) : null
            }
            sx={{
              borderRadius: 1.5,
              textTransform: "none",
              px: 4,
              py: 1.25,
              fontSize: "0.95rem",
              fontWeight: 500,
              backgroundColor: "#8a38f5",
              color: "#fff",
              minWidth: 110,
              "&:hover": { 
                backgroundColor: "#7c2fd6" 
              },
              "&:disabled": {
                backgroundColor: "#c4b5fd",
              },
            }}
          >
            {updatingStatus ? "Updating..." : "Confirm"}
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
}

export default ViewReports;
