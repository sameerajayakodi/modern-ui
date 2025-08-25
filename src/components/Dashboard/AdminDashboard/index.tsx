import { useEffect } from "react";
import { gridSpacing } from "../../../store/constants";
import { Grid, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { getTimeWelcome } from "../../../utils/utils";
import { getState, SET_BREADCRUMBS, SET_PAGEHEADER } from "../../../redux/actions/actions";
import { connect } from "react-redux";
import HomeIcon from "@mui/icons-material/Home";

import PageHeaders from "../../../utils/ui-components/PageHeaders";
import CheckInDashboard from "../check-in-dashboard";
import { useDispatch } from "react-redux";
import SummaryCard from "../summary-card";
import CustomerEngagementChart from "../customer-engagement-chart";
// import { useQuery } from "@tanstack/react-query";

function Dashboard(props: any) {
  const { auth, access } = props;

  const theme: any = useTheme();
  const dispatch = useDispatch();

  // const listCounts = useQuery({
  //   queryKey: ["dashboardCount", dayjs().startOf("day").toISOString(), true],
  //   queryFn: () => countUsersByAttendance({ date: dayjs().startOf("day").toISOString(), calculateCounts: true }),
  //   enabled: true,
  //   // placeholderData: false,
  //   // staleTime: 1000 * 60 * 5,
  // });

  useEffect(() => {
    dispatch({
      type: SET_BREADCRUMBS,
      payload: [],
    });
    dispatch({
      type: SET_PAGEHEADER,
      payload: "Analytics Dashboard",
    });
  }, []);

  return (
    <Grid container rowSpacing={gridSpacing} columnSpacing={1}>
      <Grid item textAlign="end" md={12} xs={5}>
        <Typography color={theme.palette.info.main} variant="h4" gutterBottom>
          {getTimeWelcome()}
        </Typography>
        {auth?.user && (
          <Typography color="primary" variant="h3" gutterBottom>
            <b>Hi {auth?.user?.first_name}</b>
          </Typography>
        )}
      </Grid>
      {/* {access[0] === "1" && ( */}
      {/* <Grid item md={12} sm={12} xs={12} bgcolor="green">
        <CheckInDashboard />
      </Grid> */}
      <Grid container item md={12} sm={12} xs={12} justifyContent="start" direction={"row"} columnSpacing={4} mx={2}>
        <Grid item>
          <SummaryCard
            color={"green"}
            title={"Total Questionaires"}
            onClick={function (...args: any[]) {
              throw new Error("Function not implemented.");
            }}
            value={100}
            selected={false}
            isLoading={false}
            OptionIcon={""}
            sx={undefined}
            trend={"up"}
            diff={10}
          />
        </Grid>
        <Grid item>
          <SummaryCard
            color={"purple"}
            title={"Total Sales"}
            onClick={function (...args: any[]) {
              throw new Error("Function not implemented.");
            }}
            value={2706}
            selected={false}
            isLoading={false}
            OptionIcon={""}
            sx={undefined}
            trend={"down"}
            diff={5}
          />
        </Grid>
      </Grid>

      <Grid item xs={6} mx={6}>
        <CustomerEngagementChart isLoading={false} />
      </Grid>
      {/* )} */}
    </Grid>
  );
}

const mapStateToProps = (state: any) => ({
  auth: getState(state.auth.authData),
});

export default connect(mapStateToProps)(Dashboard);
