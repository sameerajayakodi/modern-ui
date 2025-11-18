import React, { useState, useEffect } from "react";
import {
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  FormLabel,
  TextField,
  useTheme,
} from "@mui/material";
import { useFormikContext, useField } from "formik";

type CheckboxGroupWrapperProps = {
  checkboxGroup: { label: string; value: string | number }[];
  disabled?: boolean;
  name: string;
  label?: string;
  customHandleChange?: (values: (string | number)[]) => void;
  primaryColor?: string;
};

const ListCheckboxGroup: React.FC<CheckboxGroupWrapperProps> = ({
  name,
  label,
  disabled,
  checkboxGroup,
  customHandleChange,
  primaryColor,
}) => {
  const theme = useTheme();
  const { setFieldValue } = useFormikContext();
  const [field, meta] = useField(name);

  //   const [showOtherInput, setShowOtherInput] = useState(false);
  //   const [otherAnswer, setOtherAnswer] = useState("");

  //   const isNoneSelected = field.value?.default?.includes("none");

  //   useEffect(() => {
  //     const defaultValues = field.value?.default || [];
  //     // Remove duplicates if any : Important step because of <other> option
  //     if (defaultValues.length !== new Set(defaultValues).size) {
  //       const deduped = [...new Set(defaultValues)];
  //       setFieldValue(name, { ...field.value, default: deduped });
  //     }

  //     if (field.value?.default?.includes("<other>")) {
  //       setShowOtherInput(true);
  //       setOtherAnswer(field.value.other || "");
  //     }
  //   }, [field.value]);

  const handleChange = (value: string | number) => {
    // let defaultValues = field.value?.default || [];

    // if (value === "none") {
    //   if (defaultValues.length === 1 && defaultValues[0] === "none") {
    //     // If "none" is the only one selected, uncheck it
    //     setFieldValue(name, { default: [] });
    //     customHandleChange && customHandleChange([]);
    //     return;
    //   }
    //   // Otherwise, select only "none"
    //   setShowOtherInput(false);
    //   setFieldValue(name, { default: ["none"] });
    //   customHandleChange && customHandleChange(["none"]);
    //   return;
    // }

    // If any other value is selected, remove "none" if present

    // let updatedValue = defaultValues.includes(value)
    //   ? defaultValues.filter((v) => v !== value)
    //   : [...defaultValues.filter((v) => v !== "none"), value];

    // if (updatedValue.includes("<other>")) {
    //   setShowOtherInput(true);
    //   setFieldValue(name, { default: updatedValue, other: otherAnswer });
    // } else {
    //   setShowOtherInput(false);
    // }

    let updatedValues = field.value || [];
    if (updatedValues.includes(value)) {
      updatedValues = updatedValues.filter((v: string | number) => v !== value);
    } else {
      updatedValues = [...updatedValues, value];
    }

    setFieldValue(name, updatedValues);

    customHandleChange && customHandleChange(updatedValues);
  };

  const configFormControl: any = {};
  if (meta && meta.touched && meta.error) {
    configFormControl.error = true;
    configFormControl.children = meta.error;
  }

  return (
    <FormControl disabled={disabled}>
      <FormLabel>{label}</FormLabel>
      <FormGroup>
        {checkboxGroup.map((checkbox, index) => (
          <FormControlLabel
            key={index}
            control={
              <Checkbox
                checked={field.value?.default?.includes(checkbox.value)}
                onChange={() => handleChange(checkbox.value)}
                sx={{
                  color: primaryColor || theme.palette.primary.main,
                  "&.Mui-checked": {
                    color: primaryColor || theme.palette.primary.main,
                  },
                }}
                // disabled={
                //   // If "none" is selected, disable all except "none"
                //   isNoneSelected && checkbox.value !== "none"
                // }
              />
            }
            label={checkbox.label}
          />
        ))}
        {/* {showOtherInput && (
          <TextField
            variant="outlined"
            fullWidth
            margin="dense"
            value={otherAnswer}
            onChange={(e) => {
              setOtherAnswer(e.target.value);
              let updatedFieldValue = field.value;
              updatedFieldValue.other = e.target.value;
              setFieldValue(name, updatedFieldValue);
            }}
          />
        )} */}
      </FormGroup>
      <FormHelperText {...configFormControl}></FormHelperText>
    </FormControl>
  );
};

export default ListCheckboxGroup;
