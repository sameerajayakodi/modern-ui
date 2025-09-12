import { Box, Button } from "@mui/material";
import React from "react";

interface LanguageOption {
  label: string;
  value: string;
}

interface LanguageTabsProps {
  options: LanguageOption[];
  activeValue: string;
  onChange: (value: string) => void;
}

const LanguageTabs: React.FC<LanguageTabsProps> = ({
  options,
  activeValue,
  onChange,
}) => {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        mb: 4,
      }}
    >
      <Box
        role="tablist"
        aria-label="language buttons"
        sx={{
          display: "flex",
          borderRadius: 1,
          overflow: "hidden",
        }}
      >
        {options.map((option, index) => {
          const isFirst = index === 0;
          const isLast = index === options.length - 1;
          const isActive = activeValue === option.value;

          return (
            <Button
              key={option.value}
              role="tab"
              onClick={() => onChange(option.value)}
              sx={{
                color: "black",
                textTransform: "none",
                borderRadius: isFirst
                  ? "8px 0 0 8px"
                  : isLast
                  ? "0 8px 8px 0"
                  : 0,
                fontWeight: 600,
                px: 3,
                fontSize: "1rem",
                border: "1px solid",
                borderColor: "divider",
                ml: index > 0 ? "-1px" : 0,
                backgroundColor: isActive ? "#6366f120" : "inherit",
              }}
            >
              {option.label}
            </Button>
          );
        })}
      </Box>
    </Box>
  );
};

export default LanguageTabs;
