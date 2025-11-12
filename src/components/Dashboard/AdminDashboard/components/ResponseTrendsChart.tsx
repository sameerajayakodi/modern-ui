import {
  Box,
  Button,
  ButtonGroup,
  Card,
  CardContent,
  Typography,
} from "@mui/material";
import { LineChart, lineElementClasses } from "@mui/x-charts/LineChart";
import { useState } from "react";

interface ChartSeries {
  name: string;
  data: number[];
  color: string;
}

interface ChartData {
  categories: string[];
  series: ChartSeries[];
}

interface ResponseTrendsChartProps {
  chartData: ChartData;
}

function ResponseTrendsChart({ chartData }: ResponseTrendsChartProps) {
  const [period, setPeriod] = useState("monthly");

  const handlePeriodChange = (value: string) => {
    setPeriod(value);
  };

  // Transform data for MUI LineChart with area styling
  const series = chartData.series.map((s) => ({
    data: s.data,
    label: s.name,
    area: true,
    showMark: false,
    color: s.color,
  }));

  const margin = { left: 50, right: 30, top: 30, bottom: 50 };

  return (
    <Card sx={{ boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
      <CardContent>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={2}
        >
          <Box>
            <Typography variant="h6" fontWeight="bold">
              Response Trends
            </Typography>
            <Typography variant="caption" color="textSecondary">
              Monthly response volume over time
            </Typography>
          </Box>
          <ButtonGroup variant="outlined" size="small">
            {(
              [
                { label: "Weekly", value: "weekly" },
                { label: "Monthly", value: "monthly" },
                { label: "Yearly", value: "yearly" },
              ] as const
            ).map((option) => (
              <Button
                key={option.value}
                onClick={() => handlePeriodChange(option.value)}
                sx={{
                  textTransform: "none",
                  borderColor: period === option.value ? "#8a38f5" : "#e0e0e0",
                  color: period === option.value ? "#fff" : "text.primary",
                  backgroundColor:
                    period === option.value ? "#8a38f5" : "transparent",
                  "&:hover": {
                    borderColor:
                      period === option.value ? "#7c2fd6" : "#e0e0e0",
                    backgroundColor:
                      period === option.value ? "#7c2fd6" : "#f5f5f5",
                  },
                }}
              >
                {option.label}
              </Button>
            ))}
          </ButtonGroup>
        </Box>

        <Box sx={{ width: "100%", height: 300 }}>
          <LineChart
            series={series}
            xAxis={[{ scaleType: "point", data: chartData.categories }]}
            sx={{
              [`& .${lineElementClasses.root}`]: {
                display: "none",
              },
            }}
            margin={margin}
            height={300}
            grid={{ vertical: true, horizontal: true }}
            slotProps={{
              legend: {
                direction: "horizontal",
                position: { vertical: "bottom", horizontal: "center" },
              },
            }}
          />
        </Box>
      </CardContent>
    </Card>
  );
}

export default ResponseTrendsChart;
