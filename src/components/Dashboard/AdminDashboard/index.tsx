import { Box, Grid } from "@mui/material";
import { useEffect } from "react";
import { connect, useDispatch } from "react-redux";
import {
  getState,
  SET_BREADCRUMBS,
  SET_PAGEHEADER,
} from "../../../redux/actions/actions";
import {
  DonutChart,
  QuestionnaireTable,
  ResponseTrendsChart,
  SummaryCard,
} from "./components";
import {
  chartData,
  donutData,
  summaryData,
  tableData,
} from "./data/dashboardData";

function Dashboard(props: any) {
  const { auth } = props;
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch({
      type: SET_BREADCRUMBS,
      payload: [],
    });
    dispatch({
      type: SET_PAGEHEADER,
      payload: "Analytics Dashboard",
    });
  }, [dispatch]);

  return (
    <Box sx={{ p: 3 }}>
      <Grid container spacing={3}>
        {/* Summary Cards */}
        {summaryData.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <SummaryCard {...card} />
          </Grid>
        ))}

        {/* Charts Section */}
        <Grid item xs={12} md={8}>
          <ResponseTrendsChart chartData={chartData} />
        </Grid>

        <Grid item xs={12} md={4}>
          <DonutChart donutData={donutData} />
        </Grid>

        {/* Table Section */}
        <Grid item xs={12}>
          <QuestionnaireTable tableData={tableData} />
        </Grid>
      </Grid>
    </Box>
  );
}

const mapStateToProps = (state: any) => ({
  auth: getState(state.auth.authData),
});

export default connect(mapStateToProps)(Dashboard);
