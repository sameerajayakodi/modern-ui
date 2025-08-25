import React from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Button, CircularProgress, Divider, Grid, Typography } from "@mui/material";
import TextField from "../../../utils/ui-components/FormsUI/TextField";
import { gridSpacing } from "../../../store/constants";
import SelectWrapper from "../../../utils/ui-components/FormsUI/Select";
import { useMutation } from "@tanstack/react-query";
import { replaceTaxDetails } from "../../../assets/api";
import { openSuccessDialog } from "../../../utils/ui-components/pop-ups/SuccessDialog";
const TYPE = [
  { value: 0, label: "Fixed Value" },
  { value: 1, label: "Percentage" },
];

const UpdateTaxDetails = ({
  initialItem,
  fetchData,
  setOpen,
  initialData,
}: {
  initialItem: object;
  initialData: {
    formValidation?: Yup.ObjectSchema<any>;
    taxDetails?: {
      id: number;
      key: string;
      value: {
        isPercentage: number;
        rate: number;
      };
    }[];
  };
  fetchData: () => void;
  setOpen: (boolean) => void;
}) => {
  const [isLoading, setIsLoading] = React.useState(false);

  const updateTaxDetails = useMutation({
    mutationFn: (values: {
      taxRates: {
        id: any;
        value: {
          isPercentage: any;
          rate: any;
        };
      }[];
    }) => replaceTaxDetails(values),
  });

  return (
    <Formik
      initialValues={initialItem}
      validationSchema={initialData?.formValidation}
      onSubmit={(values, { setSubmitting }) => {
        const output = Object.keys(values).map((key) => ({
          id: values[key].id,
          isPercentage: values[key].isPercentage,
          rate: values[key].rate,
        }));

        const data = {
          taxRates: output.map((item: any) => ({
            id: item.id,
            value: {
              isPercentage: item.isPercentage,
              rate: item.rate,
            },
          })),
        };
        updateTaxDetails.mutate(data, {
          onSuccess: (res) => {
            if (res.status === 201) {
              fetchData();
              setOpen(false);
              setIsLoading(true);
              openSuccessDialog("Success", `Tax has been successfully updated.`);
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
            {(initialData?.taxDetails?.length || 0) > 0 &&
              initialData?.taxDetails?.map((item: any, index: number) => (
                <Grid item xs={12} key={index}>
                  <Grid container columnSpacing={1} justifyContent={"center"}>
                    <Grid item xs={12}>
                      <Divider textAlign="left">
                        <Typography variant="caption" fontWeight={"bold"}>
                          {item.key}
                        </Typography>
                      </Divider>
                    </Grid>
                    <Grid item xs={6}>
                      <SelectWrapper required name={`${item.key}.isPercentage`} label="Type" options={TYPE} customHandleChange={() => {}} />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField required type="number" name={`${item.key}.rate`} />
                    </Grid>
                  </Grid>
                </Grid>
              ))}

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
                {isLoading && <CircularProgress size={"20px"} sx={{ mr: 1, color: "gray" }} />}Update Tax Details
              </Button>
              <Button
                color="primary"
                variant="contained"
                type="button"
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
  );
};

export default UpdateTaxDetails;
