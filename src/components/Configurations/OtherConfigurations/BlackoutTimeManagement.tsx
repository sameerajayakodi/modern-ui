import { Box, Button, CircularProgress, Grid, Grow, Skeleton, Stack, Typography, useMediaQuery, useTheme } from "@mui/material";
import MainCard from "../../../utils/ui-components/MainCard";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { getBlackoutDetails, replaceBlackoutTime } from "../../../assets/api";
import { isMobile } from "react-device-detect";
import EditIcon from "@mui/icons-material/Edit";
import ViewEditDialog from "../../../utils/ui-components/ViewEditDialog";
import dayjs, { Dayjs } from "dayjs";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import { gridSpacing } from "../../../store/constants";
import TimePicker from "../../../utils/ui-components/FormsUI/TimePicker";
import { openSuccessDialog } from "../../../utils/ui-components/pop-ups/SuccessDialog";

function BlackoutManagement(props: { access: string; role: number }) {
  const theme: any = useTheme();
  const matchDownSM = useMediaQuery(theme.breakpoints.down("md"));
  const [open, setOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const listBlackoutDetails = useQuery({
    queryKey: ["blackoutDetails"],
    queryFn: () => getBlackoutDetails(),
    enabled: true,
    select: (res) => {
      const startData = res.data.data.find((item: any) => item.key === "blackout_start_timestamp");
      const endData = res.data.data.find((item: any) => item.key === "blackout_end_timestamp");

      return {
        startTime: {
          time: startData?.value,
          id: startData?.id,
        },
        endTime: {
          time: endData?.value,
          id: endData?.id,
        },
      };
    },
    // placeholderData: false,
    // staleTime: 1000 * 60 * 5,
  });

  const dialog = useMemo(
    () =>
      ViewEditDialog(UpdateBlackoutTime)({
        open: open,
        setOpen: setOpen,
        dialogTitle: "Update Blackout time Details",
        initialItem: {
          startTime: {
            time: dayjs(listBlackoutDetails?.data?.startTime?.time, "HH:mm:ss"),
            id: listBlackoutDetails?.data?.startTime?.id || 0,
          },
          endTime: {
            time: dayjs(listBlackoutDetails?.data?.endTime?.time, "HH:mm:ss"),
            id: listBlackoutDetails?.data?.endTime?.id || 0,
          },
        },
        fetchData: () => listBlackoutDetails.refetch(),
        theme: theme,
        maxWidth: "sm",
      }),
    [open]
  );

  return (
    <Grid container justifyContent="center" spacing={2}>
      <Grid item xl={open ? 7 : 8} lg={open ? 7 : 9} md={open ? 7 : 9} xs={12}>
        <MainCard>
          <Grid container spacing={1}>
            {props.access[2] === "1" && (
              <Grid item xs={12}>
                <Box display={"flex"} justifyContent={"flex-end"}>
                  <Button
                    color="primary"
                    sx={{ ...theme.typography.button }}
                    variant="contained"
                    type="button"
                    disabled={open}
                    onClick={() => {
                      setOpen(true);
                    }}
                    startIcon={!isMobile && <EditIcon />}
                  >
                    {isMobile ? <EditIcon fontSize="medium" /> : "Update Blackout Time"}
                  </Button>
                </Box>
              </Grid>
            )}
            <Grid item xs={12}>
              {listBlackoutDetails.isLoading ? (
                <Stack direction={"column"} spacing={5} padding={1}>
                  <Stack direction={"column"} width={"100%"} alignItems={"center"} spacing={2}>
                    <Stack direction={"row"} spacing={2}>
                      <Skeleton width={250} height={40} variant="rounded" />
                      <Skeleton width={250} height={40} variant="rounded" />
                    </Stack>
                    <Stack direction={"row"} spacing={2}>
                      <Skeleton width={250} height={40} variant="rounded" />
                      <Skeleton width={250} height={40} variant="rounded" />
                    </Stack>
                  </Stack>
                </Stack>
              ) : (
                <Grid container spacing={2} justifyContent="center" alignItems="center">
                  <Grid item>
                    <StackWrapper name="Start Time" icon={<AccessTimeIcon />} />
                    <StackWrapper name="End Time" icon={<AccessTimeIcon />} />
                  </Grid>

                  <Grid item>
                    <StackWrapper name={listBlackoutDetails?.data?.startTime?.time || "--:--:--"} />
                    <StackWrapper name={listBlackoutDetails?.data?.endTime?.time || "--:--:--"} />
                  </Grid>
                </Grid>
              )}
            </Grid>
          </Grid>
        </MainCard>
      </Grid>
      {open && !matchDownSM ? (
        <Grow in={open}>
          <Grid item lg={5} md={5}>
            <MainCard title={"Update Blackout Time Details"}>
              <UpdateBlackoutTime
                fetchData={() => listBlackoutDetails.refetch()}
                initialItem={{
                  startTime: {
                    time: dayjs(listBlackoutDetails?.data?.startTime?.time, "HH:mm:ss"),
                    id: listBlackoutDetails?.data?.startTime?.id || 0,
                  },
                  endTime: {
                    time: dayjs(listBlackoutDetails?.data?.endTime?.time, "HH:mm:ss"),
                    id: listBlackoutDetails?.data?.endTime?.id || 0,
                  },
                }}
                setOpen={setOpen}
              />
            </MainCard>
          </Grid>
        </Grow>
      ) : (
        dialog
      )}
    </Grid>
  );
}

export default BlackoutManagement;

function StackWrapper({ name, icon }: any) {
  const theme: any = useTheme();
  return (
    <Stack
      direction="row"
      spacing={1}
      width="100%"
      alignItems="center"
      justifyContent={"center"}
      px={2}
      py={1.5}
      mb={0.5}
      borderRadius={2}
      sx={{
        color: theme.palette.primary.dark,
        fontWeight: "bold",
        backgroundColor: theme.palette.primary.light,
        border: `1px solid ${theme.palette.primary.main}`,
        minWidth: "180px",
      }}
    >
      {icon}
      <Typography fontWeight={"bold"} sx={{ pt: 0.4 }}>
        {name}
      </Typography>
    </Stack>
  );
}

function UpdateBlackoutTime({
  initialItem,
  fetchData,
  setOpen,
}: {
  initialItem: { startTime: { time: Dayjs | string; id: number }; endTime: { time: Dayjs | string; id: number } };
  fetchData: () => void;
  setOpen: (boolean) => void;
}) {
  const [isLoading, setIsLoading] = useState(false);

  const UpdateBlackoutTime = useMutation({
    mutationFn: (values: {
      blackoutTimeStamps: {
        blackoutTimeStampId: number;
        value: string;
      }[];
    }) => replaceBlackoutTime(values),
  });

  return (
    <Grid container justifyContent="center" spacing={2}>
      <Grid item xs={8}>
        <Formik
          initialValues={{
            ...initialItem,
          }}
          enableReinitialize={true}
          validationSchema={Yup.object().shape({
            startTime: Yup.object().shape({
              time: Yup.date().required("Please input start time"),
            }),
            endTime: Yup.object().shape({
              time: Yup.date().required("Please input end time"),
            }),
          })}
          onSubmit={(values, { setSubmitting }) => {
            const data = {
              blackoutTimeStamps: [
                {
                  blackoutTimeStampId: values.startTime.id,
                  value: dayjs(values.startTime.time, "HH:mm:ss").format("HH:mm:ss"),
                },
                {
                  blackoutTimeStampId: values.endTime.id,
                  value: dayjs(values.endTime.time, "HH:mm:ss").format("HH:mm:ss"),
                },
              ],
            };
            UpdateBlackoutTime.mutate(data, {
              onSuccess: (res) => {
                if (res.status === 201) {
                  fetchData();
                  setOpen(false);
                  setIsLoading(true);
                  openSuccessDialog("Success", `Blackout time has been successfully updated.`);
                } else {
                  setIsLoading(true);
                  setSubmitting(false);
                }
              },
              onError: () => {
                setSubmitting(false);
                setIsLoading(true);
              },
            });
          }}
        >
          {({ dirty, isSubmitting, isValid }) => (
            <Form>
              <Grid container spacing={gridSpacing}>
                <Grid item xs={12}>
                  <Grid container columnSpacing={gridSpacing} justifyContent={"center"}>
                    <Grid item xs={12}>
                      <Typography variant="caption" fontWeight={"bold"}>
                        Start Time
                      </Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <TimePicker
                        name="startTime.time"
                        // minutesStep={1}
                        // maxTime = {values.endTime}
                      />
                    </Grid>
                  </Grid>
                </Grid>

                <Grid item xs={12}>
                  <Grid container columnSpacing={gridSpacing} justifyContent={"center"}>
                    <Grid item xs={12}>
                      <Typography variant="caption" fontWeight={"bold"}>
                        End Time
                      </Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <TimePicker
                        name="endTime.time"
                        // minTime={values.startTime}
                      />
                    </Grid>
                  </Grid>
                </Grid>

                <Grid
                  item
                  xs={12}
                  sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                    py: 2,
                  }}
                >
                  <Button color="primary" variant="contained" type="submit" sx={{ margin: 1 }} disabled={!dirty || isSubmitting || !isValid}>
                    {isLoading && <CircularProgress size={"20px"} sx={{ mr: 1, color: "gray" }} />}Save Blackout Time
                  </Button>
                  <Button
                    color="primary"
                    variant="contained"
                    sx={{ margin: 1 }}
                    onClick={() => {
                      setOpen(false);
                    }}
                  >
                    cancel
                  </Button>
                </Grid>
              </Grid>
            </Form>
          )}
        </Formik>
      </Grid>
    </Grid>
  );
}
