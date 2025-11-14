import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import { Box, Card, CardContent, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";

interface SummaryCardProps {
  title: string;
  value: string | number;
  trend: "up" | "down";
  diff: number;
  timeFrame: string;
  color: string;
  iconColor: string;
  icon: React.ComponentType<any>;
}

function SummaryCard({
  title,
  value,
  trend,
  diff,
  timeFrame,
  color,
  iconColor,
  icon: Icon,
}: SummaryCardProps) {
  const theme = useTheme();

  return (
    <Card sx={{ height: "100%", boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
      <CardContent>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="flex-start"
        >
          <Box flex={1}>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h3" fontWeight="bold" mb={1}>
              {value}
            </Typography>
            <Box display="flex" alignItems="center" gap={0.5}>
              {trend === "up" ? (
                <TrendingUpIcon sx={{ fontSize: 16, color: "#4CAF50" }} />
              ) : (
                <TrendingDownIcon sx={{ fontSize: 16, color: "#F44336" }} />
              )}
              <Typography
                variant="caption"
                sx={{ color: trend === "up" ? "#4CAF50" : "#F44336" }}
              >
                {diff}% {timeFrame}
              </Typography>
            </Box>
          </Box>
          <Box
            sx={{
              backgroundColor: color,
              borderRadius: 2,
              p: 1.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon sx={{ fontSize: 32, color: iconColor }} />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export default SummaryCard;
