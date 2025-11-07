import { Box, Grid, LinearProgress, Tab, Tabs, Typography, useMediaQuery, InputAdornment } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";

import { useTheme } from "@mui/material/styles";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useQuery } from "@tanstack/react-query";

import { SET_BREADCRUMBS, SET_PAGEHEADER } from "../../redux/actions/actions";
import MainCard from "../../utils/ui-components/MainCard";
import { DataGrid } from "@mui/x-data-grid";
import EmptyResultDataGrid from "../../utils/ui-components/EmptyResultDataGrid";
import { Form, Formik } from "formik";
import TextFieldWrapper from "../../utils/ui-components/FormsUI/TextField";
import DatePicker from "../../utils/ui-components/FormsUI/DatePicker";
import { getQuestionnaires } from "../../assets/api";

function ViewQuestionnaireResponses() {
  const dispatch = useDispatch();
  const theme: any = useTheme();
  const isMobile: boolean = useMediaQuery(theme.breakpoints.down("sm"));

  useEffect(() => {
    window.scrollTo(0, 0);
    dispatch({
      type: SET_BREADCRUMBS,
      payload: [
        { name: "Home", path: "/", bold: true, state: null },
        {
          name: `View Reports`,
          path: null,
          bold: false,
          state: null,
        },
      ],
    });
    dispatch({
      type: SET_PAGEHEADER,
      payload: "View Reports",
    });
  }, []);

  const [listUsers, setListUsers] = useState([]);
  const [count, setCount] = useState(0);
  const [isloading, setIsLoading] = useState(false);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });

  const columns = [
    { field: "name", headerName: "Name", width: 90, flex: 1 },
    { field: "mobile", headerName: "Questionnaire ID", width: 150, flex: 1 },
    { field: "submission_date", headerName: "Responses", width: 110, flex: 1 },
    { field: "completion", headerName: "Completion %", width: 200, flex: 1 },
    { field: "status", headerName: "Status", width: 100, flex: 1 },
    { field: "time_spent", headerName: "Time Spent", width: 150, flex: 1 },
    { field: "device", headerName: "Device", width: 100, flex: 1 },
  ];

  const questionnairesData = useQuery({
    queryKey: ["questionnaire-responses"],
    queryFn: () => getQuestionnaires(),
    select: (res) => {
      return res.data.data.questionnaires;
    },
  });

  const { data: questionnairesList, isFetching } = questionnairesData;

  console.log("questionnairesList", questionnairesList);

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <MainCard>
          <Grid container spacing={1}>
            <Grid item container direction="row" spacing={1} alignItems="flex-start" xs={12}>
              <Grid item container direction="column" lg={6}>
                <Grid item xs={6}>
                  <Typography variant="h4">Response Trends</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption">Monthly response volume over time</Typography>
                </Grid>
              </Grid>
              <Grid item justifyItems={"flex-end"} lg={6}>
                <Formik initialValues={{}} onSubmit={async (values) => {}}>
                  {() => (
                    <Form>
                      <Grid container columnSpacing={2}>
                        <Grid item>
                          <TextFieldWrapper
                            label="Search"
                            placeholder="Search.."
                            name="search"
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
                          <DatePicker
                            label="Start Date"
                            name="start_date"
                            // maxDate={values.end_date || dayjs()}
                            sx={{ minWidth: "150px", maxWidth: "200px" }}
                          />
                        </Grid>
                        <Grid item>
                          <DatePicker
                            label="End Date"
                            name="end_date"
                            // minDate={values.start_date}
                            // maxDate={dayjs()}
                            sx={{ minWidth: "150px", maxWidth: "200px" }}
                          />
                        </Grid>
                      </Grid>
                    </Form>
                  )}
                </Formik>
              </Grid>
            </Grid>
            <Grid item xs={12}>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <DataGrid
                  columns={columns}
                  rows={listUsers}
                  rowCount={count}
                  style={{ overflow: "auto" }}
                  loading={isloading}
                  slots={{
                    noRowsOverlay: EmptyResultDataGrid,
                    loadingOverlay: () => <LinearProgress />,
                  }}
                  pagination
                  paginationMode="server"
                  pageSizeOptions={[10, 25, 50]}
                  paginationModel={paginationModel}
                  onPaginationModelChange={setPaginationModel}
                />
              </Box>
            </Grid>
          </Grid>
        </MainCard>
      </Grid>
    </Grid>
  );
}

export default ViewQuestionnaireResponses;
