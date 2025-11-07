import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { Box, Grid, LinearProgress } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";

import { PeriodEnum } from "../../../assets/types/tabs";
import EmptyResultDataGrid from "../../../utils/ui-components/EmptyResultDataGrid";
import { getQuestionnaires } from "../../../assets/api";
import { render } from "react-dom";

function ResponseTrends(props: { period?: PeriodEnum }) {
  const [listUsers, setListUsers] = useState([]);
  const [count, setCount] = useState(0);
  const [isloading, setIsLoading] = useState(false);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });

  const columns = [
    {
      field: "name",
      headerName: "Name",
      width: 400,
      flex: 4,
      renderCell: (params: any) => <>{params?.row.questionnaire_name}</>,
    },
    { field: "_id", headerName: "Questionnaire ID", width: 200, flex: 2 },
    {
      field: "response",
      headerName: "Responses",
      width: 120,
      flex: 1,
      renderCell: (params: any) => <>{params?.row.analytics?.total_responses || 0}</>,
    },
    {
      field: "completion",
      headerName: "Completion Rate",
      width: 150,
      flex: 1.5,
      renderCell: (params: any) => (
        <>{`${(params?.row.analytics?.completed_responses / params?.row.analytics?.total_responses) * 100 || 0}%`}</>
      ),
    },
    { field: "status", headerName: "Status", width: 100, flex: 1 },
    {
      field: "date",
      headerName: "Created Date",
      width: 150,
      flex: 1.5,
      renderCell: (params: any) => {
        const date = new Date(params?.row.createdAt);
        return <>{date.toLocaleDateString()}</>;
      },
    },
    { field: "action", headerName: "Action", width: 90, flex: 1 },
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
    <Grid container spacing={1}>
      <Grid item xs={12} justifyContent={"center"}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
          }}
        >
          <DataGrid
            columns={columns}
            rows={questionnairesList || []}
            rowCount={questionnairesList?.length || 0}
            getRowId={(row) => row._id}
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
  );
}

export default ResponseTrends;
