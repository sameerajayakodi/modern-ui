import { Grid, Typography } from "@mui/material";
import MainCard from "../../utils/ui-components/MainCard";
import TextField from "../../utils/ui-components/FormsUI/TextField";
import { Form, Formik } from "formik";
import Checkbox from "../../utils/ui-components/FormsUI/Checkbox";
import Button from "../../utils/ui-components/FormsUI/Button";
import { useTheme } from "@emotion/react";
import { useEffect } from "react";
import { SET_BREADCRUMBS, SET_PAGEHEADER } from "../../redux/actions/actions";
import { useDispatch } from "react-redux";

import TaskAltIcon from "@mui/icons-material/TaskAlt";
import ReplayIcon from "@mui/icons-material/Replay";

const CheckboxBorder = {
  border: "1px solid rgba(198, 198, 198, 1)",
  borderRadius: "8px",
  px: 2,
};

function SurveyMain() {
  const theme: any = useTheme();
  const dispatch = useDispatch();

  useEffect(() => {
    window.scrollTo(0, 0); // Scroll to top when component mounts

    dispatch({
      type: SET_PAGEHEADER,
      payload: "Create Questionnaire",
    });

    dispatch({
      type: SET_BREADCRUMBS,
      payload: [
        {
          name: "Home",
          path: "/",
          bold: true,
          state: null,
        },
        {
          name: `Questionnaires`,
          path: null,
          bold: false,
          state: null,
        },
        {
          name: `Create Questionnaire`,
          path: null,
          bold: false,
          state: null,
        },
      ],
    });
  }, []);

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <MainCard>
          <Formik initialValues={{ name: "", description: "" }} onSubmit={(values) => console.log(values)}>
            <Form>
              <Typography variant="body2" gutterBottom>
                Questionnaire Name
              </Typography>
              <TextField fullWidth name="name" placeholder="Enter questionnaire name" sx={{ mb: 2 }} />
              <Typography variant="body2" gutterBottom>
                Description
              </Typography>
              <TextField fullWidth name="description" placeholder="Enter description" sx={{ mb: 2 }} />
              <Typography variant="body2" gutterBottom>
                Language
              </Typography>
              <Grid container display="flex" gap={4} mb={2}>
                <Grid item xs={3} sx={CheckboxBorder} mt={1}>
                  <Checkbox name="en" legend="English" customHandleChange={() => {}} />
                </Grid>
                <Grid item xs={3} sx={CheckboxBorder} mt={1}>
                  <Checkbox name="si" legend="Sinhala" customHandleChange={() => {}} />
                </Grid>
                <Grid item xs={3} sx={CheckboxBorder} mt={1}>
                  <Checkbox name="ta" legend="Tamil" customHandleChange={() => {}} />
                </Grid>
              </Grid>
              <Typography variant="body2" gutterBottom>
                Distribution Medium
              </Typography>
              <Grid container display="flex" gap={4} mb={2}>
                <Grid item xs={3} sx={CheckboxBorder} mt={1}>
                  <Checkbox name="wzp" legend="Whatsapp" customHandleChange={() => {}} />
                </Grid>
                <Grid item xs={3} sx={CheckboxBorder} mt={1}>
                  <Checkbox name="web" legend="Web Portal" customHandleChange={() => {}} />
                </Grid>
                <Grid item xs={3} sx={CheckboxBorder} mt={1}>
                  <Checkbox name="sms" legend="SMS" customHandleChange={() => {}} />
                </Grid>
              </Grid>
              <Grid container justifyContent="space-between" mt={3}>
                <Grid item>
                  <Button
                    type="button"
                    variant="contained"
                    sx={{
                      color: theme.palette.text.primary,
                      bgcolor: theme.palette.primary.light,
                      "&:hover": {
                        bgcolor: theme.palette.primary.main,
                        color: theme.palette.text.hint,
                      },
                    }}
                    startIcon={<ReplayIcon />}
                  >
                    Reset Form
                  </Button>
                </Grid>
                <Grid item>
                  <Button type="submit" variant="contained" startIcon={<TaskAltIcon />}>
                    Create Questionnaire
                  </Button>
                </Grid>
              </Grid>
            </Form>
          </Formik>
        </MainCard>
      </Grid>
    </Grid>
  );
}

export default SurveyMain;
