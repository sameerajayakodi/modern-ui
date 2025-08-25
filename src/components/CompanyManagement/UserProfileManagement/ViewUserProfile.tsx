import { Grid, Typography } from "@mui/material";

// custom components

// mui icons

import { gridSpacing } from "../../../store/constants";
import { ProfileInterface } from "../types";

function ViewProfile({
  initialItem,
}: //   fetchData,
//   setOpen,
{
  initialItem: ProfileInterface;
  initialData: object;
  fetchData: () => void;
  setOpen: (boolean) => void;
}) {
  return (
    <Grid container justifyContent="center" spacing={gridSpacing}>
      <Grid item xs={12}>
        <Typography variant="caption" fontWeight={"bold"}>
          {initialItem?.name}
        </Typography>
      </Grid>
      <Grid item xs={12}>
        <Typography variant="caption" fontWeight={"bold"}>
          {initialItem?.description}
        </Typography>
      </Grid>
    </Grid>
  );
}

export default ViewProfile;
