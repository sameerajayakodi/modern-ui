import { Grid, Tab, Tabs, Typography, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useEffect, useState } from "react";

import { PeriodTabs } from "../../assets/types/tabs";
import { PeriodEnum } from "../../assets/types/tabs";

import { useDispatch } from "react-redux";
import { SET_BREADCRUMBS, SET_PAGEHEADER } from "../../redux/actions/actions";
import MainCard from "../../utils/ui-components/MainCard";
import { TabPanel } from "../../utils/cssStyles";
import ResponseTrends from "./Datagrids/response-trends";

function ViewReports() {
  const dispatch = useDispatch();
  const theme: any = useTheme();
  const isMobile: boolean = useMediaQuery(theme.breakpoints.down("sm"));

  const [tabValue, setTabValue] = useState(0);
  const [tabList] = useState<PeriodTabs[]>([
    { value: "WEEK", label: "weekly" },
    { value: "MONTH", label: "monthly" },
    { value: "YEAR", label: "yearly" },
  ]);
  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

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

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <MainCard>
          <Grid container spacing={1}>
            <Grid item container direction="row" spacing={1} alignItems="flex-start" xs={12}>
              <Grid item container direction="column" xs={6}>
                <Grid item xs={6}>
                  <Typography variant="h4">Response Trends</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption">Monthly response volume over time</Typography>
                </Grid>
              </Grid>
              <Grid item xs={6} justifyItems={"flex-end"}>
                <Tabs value={tabValue} onChange={handleChange} variant={"scrollable"}>
                  {tabList.map((tab, index) => (
                    <Tab label={tab.label} key={index} />
                  ))}
                </Tabs>
              </Grid>
            </Grid>
            <Grid item xs={12}>
              <TabPanel value={tabValue} index={0}>
                <ResponseTrends period={PeriodEnum.WEEK} />
              </TabPanel>
              <TabPanel value={tabValue} index={1}>
                <ResponseTrends period={PeriodEnum.MONTH} />
              </TabPanel>
              <TabPanel value={tabValue} index={2}>
                <ResponseTrends period={PeriodEnum.YEAR} />
              </TabPanel>
            </Grid>
          </Grid>
        </MainCard>
      </Grid>
    </Grid>
  );
}

export default ViewReports;
