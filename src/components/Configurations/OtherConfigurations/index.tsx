import React, { useEffect, useState } from "react";

// custom components
import { TabPanel } from "../../../utils/cssStyles";
import { gridSpacing } from "../../../store/constants";
import PageHeaders from "../../../utils/ui-components/PageHeaders";

// mui
import { useTheme } from "@mui/material/styles";
import { Grid, Tabs, Tab, useMediaQuery } from "@mui/material";

// mui icon
import { useDispatch } from "react-redux";
import { SET_BREADCRUMBS } from "../../../redux/actions/actions";
import AlignHorizontalLeftIcon from "@mui/icons-material/AlignHorizontalLeft";
import WatchOffIcon from "@mui/icons-material/WatchOff";
import AssuredWorkloadIcon from "@mui/icons-material/AssuredWorkload";
import TaxManagement from "./TaxManagement";
import BlackoutManagement from "./BlackoutTimeManagement";

function OtherConfigurations(props: { access: string; role: number }) {
  const theme: any = useTheme();
  const dispatch = useDispatch();
  const matchDownmd = useMediaQuery(theme.breakpoints.up("md"));
  const [tabValue, setTabValue] = useState(0);
  const [tabList] = useState<
    {
      value: "TAX" | "BLACKOUT_TIME";
      label: string;
      icon: React.ReactElement;
    }[]
  >([
    { value: "TAX" as const, label: "Tax Mangement", icon: <AssuredWorkloadIcon /> },
    { value: "BLACKOUT_TIME" as const, label: "Blackout Time", icon: <WatchOffIcon /> },
  ]);

  const handleChange = (event, newValue) => {
    setTabValue(newValue);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    setTabValue(0);
  }, [matchDownmd]);

  useEffect(() => {
    dispatch({
      type: SET_BREADCRUMBS,
      payload: [
        { name: "Home", path: "/Dashboard", bold: true, state: null },
        {
          name: `Configurations`,
          path: null,
          bold: false,
          state: null,
        },
        {
          name: `Other`,
          path: null,
          bold: false,
          state: null,
        },
      ],
    });
  }, []);

  return (
    <Grid container justifyContent="center" spacing={gridSpacing}>
      <Grid item xs={12}>
        <PageHeaders HeaderIcon={<AlignHorizontalLeftIcon />} headerTitle={"Other Configurations"} />
      </Grid>
      <Grid item container xs={12} spacing={1}>
        <Grid item xs={12}>
          <Tabs value={tabValue} onChange={handleChange} variant={"scrollable"}>
            {tabList.map((tab, index) => (
              <Tab iconPosition="start" label={tab.label} key={index} icon={tab.icon} />
            ))}
          </Tabs>
          <TabPanel value={tabValue} index={0}>
            <TaxManagement access={props.access} role={props.role} />
          </TabPanel>
          <TabPanel value={tabValue} index={1}>
            <BlackoutManagement access={props.access} role={props.role} />
          </TabPanel>
        </Grid>
      </Grid>
    </Grid>
  );
}

export default OtherConfigurations;
