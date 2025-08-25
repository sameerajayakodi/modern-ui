import { useState } from "react";
import { Box, Grid, LinearProgress } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";

import { PeriodEnum } from "../../../assets/types/tabs";
import EmptyResultDataGrid from "../../../utils/ui-components/EmptyResultDataGrid";

function ResponseTrends(props: { period?: PeriodEnum }) {
  const [listUsers, setListUsers] = useState([]);
  const [count, setCount] = useState(0);
  const [isloading, setIsLoading] = useState(false);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });

  const columns = [
    { field: "id", headerName: "ID", width: 90, flex: 1 },
    { field: "name", headerName: "Name", width: 150, flex: 1 },
    { field: "age", headerName: "Age", width: 110, flex: 1 },
    { field: "email", headerName: props.period, width: 200, flex: 1 },
  ];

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
  );
}

export default ResponseTrends;
