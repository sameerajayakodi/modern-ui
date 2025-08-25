import React from "react";
import { Checkbox, FormControl, FormControlLabel, FormGroup, FormHelperText, FormLabel, useTheme } from "@mui/material";
import { useFormikContext, useField } from "formik";

type CheckboxGroupWrapperProps = {
  checkboxGroup: { label: string; value: string | number }[];
  disabled: boolean;
  name: string;
  label: string;
  customHandleChange?: (values: (string | number)[]) => void;
};

const CheckboxGroupWrapper: React.FC<CheckboxGroupWrapperProps> = ({
  name,
  label,
  disabled,
  checkboxGroup,
  customHandleChange,
}) => {
  const theme = useTheme();
  const { setFieldValue } = useFormikContext();
  const [field, meta] = useField(name);

  const handleChange = (value: string | number) => {
    const currentValue: (string | number)[] = field.value || [];
    const updatedValue = currentValue.includes(value)
      ? currentValue.filter((v) => v !== value)
      : [...currentValue, value];
    setFieldValue(name, updatedValue);
    customHandleChange && customHandleChange(updatedValue);
  };

  const configFormControl: any = {};
  if (meta && meta.touched && meta.error) {
    configFormControl.error = true;
    configFormControl.children = meta.error;
  }

  return (
    <FormControl disabled={disabled}>
      <FormLabel>{label}</FormLabel>
      <FormGroup row>
        {checkboxGroup.map((checkbox, index) => (
          <FormControlLabel
            key={index}
            control={
              <Checkbox
                checked={field.value?.includes(checkbox.value)}
                onChange={() => handleChange(checkbox.value)}
                sx={{
                  color: theme.palette.primary.main,
                  "&.Mui-checked": {
                    color: theme.palette.primary.main,
                  },
                }}
              />
            }
            label={checkbox.label}
          />
        ))}
      </FormGroup>
      <FormHelperText {...configFormControl}></FormHelperText>
    </FormControl>
  );
};

export default CheckboxGroupWrapper;
