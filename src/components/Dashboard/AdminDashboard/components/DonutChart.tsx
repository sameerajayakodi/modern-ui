import { Box, Card, CardContent, Typography } from "@mui/material";
import { PieChart } from "@mui/x-charts/PieChart";

interface DonutDataItem {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  donutData: DonutDataItem[];
}

function DonutChart({ donutData }: DonutChartProps) {
  // Transform data for MUI PieChart
  const pieData = donutData.map((item, index) => ({
    id: index,
    value: item.value,
    label: item.label,
    color: item.color,
  }));

  return (
    <Card sx={{ boxShadow: "0 2px 8px rgba(0,0,0,0.1)", height: "100%" }}>
      <CardContent>
        <Typography variant="h6" fontWeight="bold" mb={0.5}>
          Response Trends
        </Typography>
        <Typography
          variant="caption"
          color="textSecondary"
          mb={3}
          display="block"
        >
          Monthly response volume over time
        </Typography>

        <Box
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
        >
          <PieChart
            series={[
              {
                data: pieData,
                innerRadius: 60,
                outerRadius: 100,
                paddingAngle: 0,
                cornerRadius: 0,
              },
            ]}
            width={300}
            height={200}
            margin={{ top: 20, bottom: 20, left: 20, right: 20 }}
          />

          <Box mt={3} width="100%">
            {donutData.map((item) => (
              <Box
                key={item.label}
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                mb={1}
              >
                <Box display="flex" alignItems="center" gap={1}>
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: "50%",
                      backgroundColor: item.color,
                    }}
                  />
                  <Typography variant="body2">{item.label}</Typography>
                </Box>
                <Typography variant="body2" fontWeight="bold">
                  {item.value}%
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export default DonutChart;
