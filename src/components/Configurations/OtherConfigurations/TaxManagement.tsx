import {
  Box,
  Button,
  Grid,
  Grow,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import MainCard from "../../../utils/ui-components/MainCard";
import * as Yup from "yup";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getTaxDetails } from "../../../assets/api";
import EmptyResult from "../../../utils/ui-components/EmptyResult";
import Spinner from "../../../utils/ui-components/Spinner";
import { isMobile } from "react-device-detect";
import EditIcon from "@mui/icons-material/Edit";
import ViewEditDialog from "../../../utils/ui-components/ViewEditDialog";
import UpdateTaxDetails from "./UpdateTaxDetails";

function TaxManagement(props: { access: string; role: number }) {
  const theme: any = useTheme();
  const matchDownSM = useMediaQuery(theme.breakpoints.down("md"));
  const [open, setOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const listTax = useQuery({
    queryKey: ["taxlist"],
    queryFn: () => getTaxDetails(),
    enabled: true,
    select: (res) => {
      const data = res.data.data.reduce((acc: any, item: any) => {
        acc[item.key] = {
          ...JSON.parse(item.value),
          id: item.id,
        };
        return acc;
      }, {});

      const validationSchema = Yup.object().shape(
        res.data.data.reduce((acc: any, item: any) => {
          acc[item.key] = Yup.object().shape({
            rate: Yup.number()
              .required("Please input NBT value")
              .typeError("Allowed numbers only")
              .test(
                "maxDigitsAfterDecimal",
                "number field must have 2 digits after decimal or less",
                (number) => !number || /^\d+(\.\d{1,2})?$/.test(String(number))
              ),
            isPercentage: Yup.number().required("Please select type"),
          });
          return acc;
        }, {})
      );

      const taxDetails = res.data.data.map((item: any) => ({
        ...item,
        value: JSON.parse(item.value),
      }));

      return { data, validationSchema, taxDetails };
    },
    // placeholderData: false,
    // staleTime: 1000 * 60 * 5,
  });

  const dialog = useMemo(
    () =>
      ViewEditDialog(UpdateTaxDetails)({
        open: open,
        setOpen: setOpen,
        dialogTitle: "Update Tax Details",
        initialItem: listTax.data?.data,
        fetchData: () => listTax.refetch(),
        theme: theme,
        maxWidth: "sm",
        initialData: { formValidation: listTax?.data?.validationSchema, taxDetails: listTax?.data?.taxDetails },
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
                    {isMobile ? <EditIcon fontSize="medium" /> : "Update Tax"}
                  </Button>
                </Box>
              </Grid>
            )}
            <Grid item xs={12}>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Tax Type</TableCell>
                      <TableCell>Percentage</TableCell>
                      <TableCell>Fixed Value</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {!listTax.isLoading &&
                      (listTax.data?.taxDetails?.length || 0) > 0 &&
                      listTax.data?.taxDetails.map((tax, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <Typography variant="caption" fontWeight={"bold"}>
                              {tax?.key}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="caption" fontWeight={"bold"}>
                              {tax.value.isPercentage === 0 ? tax.value.rate : "-"}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="caption" fontWeight={"bold"}>
                              {tax.value.isPercentage === 1 ? tax.value.rate : "-"}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
                {!listTax.data?.taxDetails?.length && !listTax.isLoading ? (
                  <EmptyResult />
                ) : listTax.isLoading ? (
                  <Box
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexDirection: "column",
                      minHeight: "40vh",
                    }}
                  >
                    <Spinner />
                  </Box>
                ) : null}
              </TableContainer>
            </Grid>
          </Grid>
        </MainCard>
      </Grid>
      {open && !matchDownSM ? (
        <Grow in={open}>
          <Grid item lg={5} md={5}>
            <MainCard title={"Update Tax Details"}>
              <UpdateTaxDetails
                fetchData={() => listTax.refetch()}
                initialData={{ formValidation: listTax?.data?.validationSchema, taxDetails: listTax?.data?.taxDetails }}
                initialItem={listTax.data?.data}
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

export default TaxManagement;
