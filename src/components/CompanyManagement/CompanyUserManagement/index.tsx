import { useEffect, useState } from "react";

// custom components
import { TabPanel } from "../../../utils/cssStyles";
import { gridSpacing } from "../../../store/constants";
import PageHeaders from "../../../utils/ui-components/PageHeaders";

// mui
import { useTheme } from "@mui/material/styles";
import { Grid, Tabs, Tab, useMediaQuery } from "@mui/material";

// mui icon
import ApartmentIcon from "@mui/icons-material/Apartment";
import { useDispatch } from "react-redux";
import { SET_BREADCRUMBS } from "../../../redux/actions/actions";
import { useLocation, useParams } from "react-router-dom";
import ParentUserManagement from "./ParentUserList";
import ApiUserManagement from "./ApiUserList";

function CompanyView(props: { access: string; role: number }) {
  const theme: any = useTheme();
  const dispatch = useDispatch();
  const { state } = useLocation();
  const { id } = useParams();
  const matchDownmd = useMediaQuery(theme.breakpoints.up("md"));
  const [tabValue, setTabValue] = useState(0);
  const [LeaveStatusTypes] = useState<
    {
      value: "PARENT_USER" | "API_USER";
      label: string;
    }[]
  >([
    { value: "PARENT_USER" as const, label: "Parent Users" },
    { value: "API_USER" as const, label: "API Users" },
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
          name: `Client Company`,
          path: "/company",
          bold: false,
          state: state || null,
        },
        {
          name: ` ${state ? state?.data?.business_name : `ID: ${id}`}`,
          path: null,
          bold: true,
          state: null,
        },
      ],
    });
  }, []);

  return (
    <Grid container justifyContent="center" spacing={gridSpacing}>
      <Grid item xs={12}>
        <PageHeaders HeaderIcon={<ApartmentIcon />} headerTitle={"Company Management"} />
      </Grid>
      <Grid item container xs={12} spacing={1}>
        <Grid item xs={12}>
          <Tabs value={tabValue} onChange={handleChange} variant={"scrollable"}>
            {LeaveStatusTypes.map((empType, index) => (
              <Tab iconPosition="end" label={empType.label} key={index} />
            ))}
          </Tabs>
          <TabPanel value={tabValue} index={0}>
            <ParentUserManagement access={props.access} role={props.role} />
          </TabPanel>
          <TabPanel value={tabValue} index={1}>
            <ApiUserManagement access={props.access} role={props.role} />
          </TabPanel>
        </Grid>
      </Grid>
    </Grid>
  );
}

export default CompanyView;
