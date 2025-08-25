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
import WifiTetheringIcon from "@mui/icons-material/WifiTethering";
import MessageIcon from "@mui/icons-material/Message";
import HubIcon from "@mui/icons-material/Hub";
import ChannelList from "./ChannelList";

function ChannelConfigurations(props: { access: string; role: number }) {
  const theme: any = useTheme();
  const dispatch = useDispatch();
  const matchDownmd = useMediaQuery(theme.breakpoints.up("md"));
  const [tabValue, setTabValue] = useState(0);
  const [tabList] = useState<
    {
      value: "SMS" | "DATA";
      label: string;
      icon: React.ReactElement;
    }[]
  >([
    { value: "SMS" as const, label: "SMS Channels", icon: <MessageIcon /> },
    { value: "DATA" as const, label: "Data Channels", icon: <WifiTetheringIcon /> },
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
          name: `Channels`,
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
        <PageHeaders HeaderIcon={<HubIcon />} headerTitle={"Channels Configurations"} />
      </Grid>
      <Grid item container xs={12} spacing={1}>
        <Grid item xs={12}>
          <Tabs value={tabValue} onChange={handleChange} variant={"scrollable"}>
            {tabList.map((tab, index) => (
              <Tab iconPosition="start" label={tab.label} key={index} icon={tab.icon} />
            ))}
          </Tabs>
          <TabPanel value={tabValue} index={0}>
            <ChannelList access={props.access} role={props.role} type={tabList[tabValue].value} />
          </TabPanel>
          <TabPanel value={tabValue} index={1}>
            <ChannelList access={props.access} role={props.role} type={tabList[tabValue].value} />
          </TabPanel>
        </Grid>
      </Grid>
    </Grid>
  );
}

export default ChannelConfigurations;
