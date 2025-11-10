import {
  Box,
  Card,
  CardContent,
  ToggleButton,
  ToggleButtonGroup,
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
          <ToggleButtonGroup
            value={period}
            exclusive
            onChange={(e, newPeriod) => newPeriod && setPeriod(newPeriod)}
            size="small"
            sx={{
              "& .MuiToggleButton-root": {
                color: "#666",
                borderColor: "#e0e0e0",
                "&.Mui-selected": {
                  backgroundColor: "#8a38f5",
                  color: "white",
                  "&:hover": {
                    backgroundColor: "#7c2fd6",
                  },
                },
                "&:hover": {
                  backgroundColor: "#f5f5f5",
                },
              },
            }}
          >
            <ToggleButton value="weekly">Weekly</ToggleButton>
            <ToggleButton value="monthly">Monthly</ToggleButton>
            <ToggleButton value="yearly">Yearly</ToggleButton>
          </ToggleButtonGroup>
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
