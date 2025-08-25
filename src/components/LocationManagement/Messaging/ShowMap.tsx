import { Box, Button, Grid, useMediaQuery, useTheme } from "@mui/material";
import MapComponent from "../../../utils/ui-components/Map";
// import { useState } from "react";

export default function ShowMap({ initialItem, setOpen }: { initialItem: any; setOpen: (x: boolean) => void }) {
  const theme: any = useTheme();
  const isBreackPointSM = useMediaQuery(theme.breakpoints.down("md"));

  const locations: { lat: number; lng: number; name: string }[] = [
    {
      lat: initialItem.latitude,
      lng: initialItem.longitude,
      name: "",
    },
  ];

  return (
    <Grid container spacing={2}>
      <Grid item xs={12} sx={{ height: "40vh" }}>
        <MapComponent zoom={16} locations={locations} centerLocation={[locations[0].lat, locations[0].lng]} />
        {/* <iframe
          width="100%"
          height="100%"
          style={{ border: 0 }}
          loading="lazy"
          allowFullScreen
          src={`https://www.google.com/maps?q=${locations[0].lat},${locations[0].lng}&z=15&output=embed`}
        /> */}
      </Grid>
      {!isBreackPointSM && (
        <Grid item xs={12}>
          <Box display={"flex"} justifyContent={"flex-end"}>
            <Button variant="contained" onClick={() => setOpen(false)}>
              Close
            </Button>
          </Box>
        </Grid>
      )}
    </Grid>
  );
}
