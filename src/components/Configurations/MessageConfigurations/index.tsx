import { useTheme } from "@emotion/react";
import { gridSpacing } from "../../../store/constants";
import { Box, Grid, Typography, Button, CircularProgress, Skeleton } from "@mui/material";
import MessageIcon from "@mui/icons-material/Message";
import React, { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { SET_BREADCRUMBS } from "../../../redux/actions/actions";
import { Form, Formik } from "formik";
import * as Yup from "yup";

import PageHeaders from "../../../utils/ui-components/PageHeaders";
import { openSnackBar } from "../../../utils/ui-components/CustomSnackBar";

import { getTempateMessage, updateTempateMessage } from "../../../assets/api";
import MainCard from "../../../utils/ui-components/MainCard";
import { htmlToString } from "../../../utils/utils";
import { openErrorDialog } from "../../../utils/ui-components/pop-ups/ErrorDialog";
import urlImage from "../../../assets/images/col1_tag.png";

function TemplateMessage() {
  const theme: any = useTheme();
  const dispatch = useDispatch();
  const textAreaRef: any = useRef(null);
  const [msg, setMsg] = useState("");
  const [textMsg, setTextMsg] = useState("");

  const [initialState, setInitialState] = useState({
    message: "",
  });
  const [isLoadingSave, setIsLoadingSave] = useState(false);
  const [isLoadingGetMessage, setIsLoadingGetMessage] = useState<boolean>(false);

  useEffect(() => {
    window.scrollTo(0, 0); // Scroll to top when component mounts
  }, []);

  useEffect(() => {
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
          name: `Configurations`,
          path: null,
          bold: false,
          state: null,
        },
        {
          name: `Template Message`,
          path: null,
          bold: false,
          state: null,
        },
      ],
    });

    getTempateMessage().then((response) => {
      setIsLoadingGetMessage(true);

      if (response.data) {
        const messageText = response.data.data?.message || "";
        const hasLocationVar = messageText.includes("#_VAR_LOCATION_LINK_#");

        const imgHtml = `<img src=${urlImage} id="img_col1" width="100" alt=""/>`;
        let parsedHtml = hasLocationVar ? messageText.replace("#_VAR_LOCATION_LINK_#", imgHtml) : messageText;

        parsedHtml = parsedHtml
          .trim()
          .split("\n")
          .map((line) => `<div>${line === "" ? "<br>" : line}</div>`)
          .join("");

        // Set internal state
        setInitialState({
          message: messageText,
        });

        setMsg(parsedHtml);
        setTextMsg(messageText);

        // 👇 Set the HTML content directly into the contentEditable div
        if (textAreaRef.current) {
          textAreaRef.current.innerHTML = parsedHtml;

          // optional: focus after setting
          textAreaRef.current.focus();
        }
      }
      setIsLoadingGetMessage(false);
    });
  }, []);

  const handleSubmitTemplateMessage = async () => {
    setIsLoadingSave(true);
    try {
      const response = await updateTempateMessage(textMsg);
      if (response.status === 200) {
        openSnackBar("Template message updated successfully", "success", 3000);
      }
    } catch (error) {
      openSnackBar(String(error), "error", 3000);
    } finally {
      setIsLoadingSave(false);
    }
  };

  function onNameChange(setFieldValue: any) {
    setMsg(htmlToString(textAreaRef)?.msg);
    setTextMsg(htmlToString(textAreaRef)?.textMsg);
    setFieldValue("message", htmlToString(textAreaRef)?.textMsg);
  }

  function pasteEvent(event: ClipboardEvent) {
    const clipboardText = event.clipboardData?.getData("text/html");

    let msg = "Already added column ";
    const columns: any[] = [];

    if (document.getElementById("img_col1") && clipboardText?.includes('id="img_col1" width="100"')) {
      if (document.getElementById("img_col1") && clipboardText.includes('id="img_col1" width="100"')) {
        columns.push("[1]");
      }

      msg = msg + columns.join(",");

      openErrorDialog("Can't paste here", msg);

      document.execCommand("insertText", false, "");
    }
  }

  function insertImage() {
    const img = `<img src=${urlImage} id="img_col1" width="100" alt=""/>`;
    document.execCommand("insertHTML", false, img);
    textAreaRef.current.focus();
  }

  function imgRemove() {
    document.getElementById(`img_col1`)?.remove();
    textAreaRef.current.focus();
  }

  return (
    <Grid container rowSpacing={gridSpacing} columnSpacing={1} justifyContent={"left"}>
      <Grid item md={12} xs={12} alignItems={"left"}>
        <PageHeaders HeaderIcon={<MessageIcon />} headerTitle={"Template Message"} />
      </Grid>

      <Grid item xs={12}>
        <MainCard>
          <Formik
            enableReinitialize
            initialValues={initialState}
            validationSchema={Yup.object().shape({
              message: Yup.string().max(1000, "Message must contain below 1000 characters").required("Please enter Message"),
            })}
            onSubmit={() => {
              handleSubmitTemplateMessage();
            }}
          >
            {({ values, dirty, isSubmitting, isValid, setFieldValue }) => (
              <Form>
                <Grid container spacing={1}>
                  <Grid item xs={12}>
                    {!document.getElementById("img_col1") ? (
                      <Button color="primary" variant="contained" onClick={() => insertImage()}>
                        Add Location Link
                      </Button>
                    ) : (
                      <Button
                        color="error"
                        variant="outlined"
                        onClick={() => {
                          imgRemove();
                          onNameChange(setFieldValue);
                        }}
                      >
                        Remove Location Link
                      </Button>
                    )}
                  </Grid>
                  {isLoadingGetMessage ? (
                    <Grid item xs={12}>
                      <Skeleton variant="rectangular" animation="wave" width="100%">
                        <div style={{ paddingTop: "200px" }} />
                      </Skeleton>
                    </Grid>
                  ) : (
                    <Grid item xs={12}>
                      <div
                        contentEditable={true}
                        ref={textAreaRef}
                        onInput={() => onNameChange(setFieldValue)}
                        onPaste={(e: ClipboardEvent) => pasteEvent(e)}
                        style={{
                          backgroundColor: theme.palette.mode === "light" ? theme.palette.grey[50] : theme.palette.white[50],
                          border: `0.5px solid ${theme.palette.mode === "light" ? theme.palette.grey[300] : theme.palette.white[300]}`,
                          padding: "15px",
                          marginTop: 15,
                          borderRadius: `5px`,
                          height: 200,
                        }}
                      ></div>
                      {["#_VAR_LOCATION_LINK_#"].some((keyword) => msg.includes(keyword)) ? (
                        <Typography variant="caption" color="error" mt={2}>
                          Can't use key words
                        </Typography>
                      ) : values.message.match(/#_VAR_LOCATION_LINK_#+/g)?.length ? (
                        (values.message.match(/#_VAR_LOCATION_LINK_#+/g)?.length || 0) > 1 && (
                          <Typography variant="caption" color="error" mt={2}>
                            Location link can be used only once.
                          </Typography>
                        )
                      ) : (
                        <Typography variant="caption" color="error" mt={2}>
                          Must have include location URL
                        </Typography>
                      )}
                    </Grid>
                  )}
                  <Grid item xs={12}>
                    <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                      <Button
                        variant="contained"
                        type="submit"
                        disabled={
                          isLoadingSave ||
                          !dirty ||
                          isSubmitting ||
                          !isValid ||
                          !values.message.match(/#_VAR_LOCATION_LINK_#+/g)?.length ||
                          (values.message.match(/#_VAR_LOCATION_LINK_#+/g)?.length || 0) > 1
                        }
                        startIcon={isLoadingSave && <CircularProgress size={20} />}
                      >
                        Save Message
                      </Button>
                    </Box>
                  </Grid>
                </Grid>
              </Form>
            )}
          </Formik>
        </MainCard>
      </Grid>
    </Grid>
  );
}

export default TemplateMessage;
