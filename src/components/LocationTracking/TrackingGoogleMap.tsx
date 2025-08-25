import { Box, Button, CircularProgress, Grid, Stack, Typography, useMediaQuery, useTheme } from "@mui/material";
import { Link, useNavigate, useParams } from "react-router-dom";
import React, { useEffect, useState } from "react";
import site_landing_light from "../../assets/images/site_landing_light.png";
// import MapComponent from "../../utils/ui-components/Map";
import MainCard from "../../utils/ui-components/MainCard";
import { useMutation } from "@tanstack/react-query";
import { updateClickTime, updateLocation } from "../../assets/api";
import { openSnackBar } from "../../utils/ui-components/CustomSnackBar";
import { deviceType, osName, browserName } from "react-device-detect";

export const getDeviceInfo = async () => {
  try {
    const response = await fetch("https://api.ipify.org?format=json");
    const data = await response.json();

    return {
      device: deviceType,
      platform: osName,
      browser: browserName,
      ipAddress: data.ip,
    };
  } catch (error) {
    console.error("Failed to fetch IP:", error);
    return {
      device: deviceType,
      platform: osName,
      browser: browserName,
      ipAddress: "Unavailable",
    };
  }
};

const LocationTrackingGoogleMap: React.FC = () => {
  const theme: any = useTheme();
  const { token } = useParams();
  const matchDownSM = useMediaQuery(theme.breakpoints.down("md"));
  const [location, setLocation] = useState<{ lat: number; long: number } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLocationFetched, setIsLocationFetched] = useState(false);
  const navigate = useNavigate();
  const [deviceInfo, setDeviceInfo] = useState({
    device: "",
    platform: "",
    browser: "",
    ipAddress: "",
  });

  const updateOnLoad = useMutation({
    mutationFn: (values: { token: string }) => updateClickTime(values),
  });

  useEffect(() => {
    // const params = new URLSearchParams(window.location.search);
    // const tokenFromURL = params.get("token");
    if (!token) {
      openSnackBar("Valid URL not found", "error", 6000);
      navigate("/location-failure");
    } else {
      updateOnLoad.mutate(
        {
          token: token || "",
        },
        {
          onSuccess: (res) => {
            if (res.status === 200) {
              if (!res.data?.data) {
                getCurrentLocation();
              } else {
                openSnackBar("Success fully loaded", "success", 6000);
                setLocation({
                  lat: res.data.data.latitude,
                  long: res.data.data.longitude,
                });
                setIsLocationFetched(true);
              }
            }
          },
          onError: () => {},
        }
      );

      getDeviceInfo().then((info) => {
        setDeviceInfo(info);
      });
    }
    // setToken(token);
  }, []);

  const getCurrentLocation = () => {
    // Fetch the user's current location on mount
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          openSnackBar("Success fully loaded", "success", 6000);

          const { latitude, longitude } = position.coords;
          setLocation({ lat: latitude, long: longitude });
          setIsLocationFetched(true);
        },
        (error) => {
          console.error("Error fetching location: ", error);
          alert("Unable to fetch your location");
          setIsLocationFetched(true);
        },
        {
          enableHighAccuracy: true,
          maximumAge: 6000,
        }
      );
    }
  };

  const submitLocation = useMutation({
    mutationFn: (values: { latitude: number; longitude: number; device: string; platform: string; browser: string; ipAddress: string }) =>
      updateLocation(values, token || ""),
  });

  return (
    <Grid container justifyContent={"center"}>
      <Grid item xl={6} lg={6} md={8} sm={10} xs={11}>
        <MainCard
          sx={{
            padding: { xl: 1.5, lg: 1.4, md: 1, sm: 0.5, xs: "10px 0 0 0" },
          }}
        >
          <Grid container spacing={2} alignItems="center" justifyContent="start">
            <Grid item container spacing={2} alignItems="center" justifyContent="start">
              <Link to="#">
                <img height="85" src={site_landing_light} alt="" />
              </Link>
            </Grid>
            <Grid item>
              <Grid container direction={matchDownSM ? "column-reverse" : "row"} alignItems="center" justifyContent="center">
                <Grid item>
                  <Stack alignItems="start" justifyContent="center" spacing={1}>
                    <Typography color={theme.palette.grey[600]} gutterBottom variant={matchDownSM ? "h3" : "h2"}>
                      Current Location
                    </Typography>
                    <Typography variant="caption" fontSize="16px" textAlign={matchDownSM ? "center" : "inherit"}>
                      {!updateOnLoad.data?.data?.data ? "Share your location" : "Location shared"}
                    </Typography>
                  </Stack>
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={12}>
              <Grid item xs={12} sx={{ height: "45vh" }}>
                <Box sx={{ position: "relative", height: "100%" }}>
                  {!isLocationFetched && (
                    <Box
                      sx={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        backgroundColor: "rgba(255, 255, 255, 0.5)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 2000,
                      }}
                    >
                      <CircularProgress />
                    </Box>
                  )}
                  <iframe
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    loading="lazy"
                    allowFullScreen
                    src={
                      location && location.lat && location.long
                        ? `https://www.google.com/maps?q=${location.lat},${location.long}&z=15&output=embed`
                        : `https://www.google.com/maps?q=sri+lanka&z=7&output=embed`
                    }
                  />
                </Box>
              </Grid>
            </Grid>
            <Grid item xs={12}>
              <Stack direction="row" justifyContent="center" alignItems="center">
                <Button
                  variant="contained"
                  fullWidth
                  size="medium"
                  disabled={!location || isLoading || !!updateOnLoad.data?.data?.data}
                  sx={{ fontWeight: 550 }}
                  startIcon={
                    isLoading && (
                      <CircularProgress
                        size={"20px"}
                        sx={{
                          mr: 1,
                          color: "gray",
                        }}
                      />
                    )
                  }
                  onClick={() => {
                    if (location) {
                      setIsLoading(true);
                      submitLocation.mutate(
                        {
                          latitude: location.lat,
                          longitude: location.long,
                          ...deviceInfo,
                        },
                        {
                          onSuccess: (res) => {
                            if (res.data) {
                              openSnackBar("Location has been successfully submitted.", "success", 6000);
                              setIsLoading(false);
                              updateOnLoad.mutate(
                                {
                                  token: token || "",
                                },
                                {
                                  onSuccess: (res) => {
                                    if (res.status === 200) {
                                      if (!res.data?.data) {
                                        getCurrentLocation();
                                      } else {
                                        setLocation({
                                          lat: res.data.data.latitude,
                                          long: res.data.data.longitude,
                                        });
                                      }
                                    }
                                  },
                                  onError: () => {},
                                }
                              );
                            } else {
                              setIsLoading(false);
                            }
                          },
                          onError: () => {
                            setIsLoading(false);
                          },
                        }
                      );
                    }
                  }}
                >
                  Share
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </MainCard>
      </Grid>
    </Grid>
  );
};

export default LocationTrackingGoogleMap;
