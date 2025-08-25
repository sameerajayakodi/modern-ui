import { useEffect } from "react";
import { gridSpacing } from "../../../store/constants";
import { Grid, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { getTimeWelcome } from "../../../utils/utils";
import { getState, SET_BREADCRUMBS } from "../../../redux/actions/actions";
import { connect } from "react-redux";
import HomeIcon from "@mui/icons-material/Home";

import PageHeaders from "../../../utils/ui-components/PageHeaders";
import CheckInDashboard from "../check-in-dashboard";
import { useDispatch } from "react-redux";
// import { useQuery } from "@tanstack/react-query";

function ClientDashboard(props: any) {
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
  }, []);

  return (
    <Grid container rowSpacing={gridSpacing} columnSpacing={1} justifyContent={"center"}>
      <Grid item md={7} xs={7}>
        <PageHeaders HeaderIcon={<HomeIcon />} headerTitle={"Dashboard"} />
      </Grid>
      <Grid item textAlign="end" md={5} xs={5}>
        <Typography color={theme.palette.info.main} variant="h4" gutterBottom>
          {getTimeWelcome()}
        </Typography>
        {auth?.nameInitials && (
          <Typography color="primary" variant="h3" gutterBottom>
            <b>Hi {auth?.nameInitials}</b>
          </Typography>
        )}
      </Grid>
    </Grid>
  );
}

const mapStateToProps = (state: any) => ({
  auth: getState(state.auth.authData),
});

export default connect(mapStateToProps)(ClientDashboard);
