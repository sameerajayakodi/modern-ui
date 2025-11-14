import { CircularProgress, Grid, IconButton, Tooltip } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import Fingerprint from "@mui/icons-material/Fingerprint";

interface CheckInButtonProps {
  job: {
    id: number;
    userId: number | null;
    createdAt: string | null;
    endedAt: string | null;
  } | null;
  isLoading: boolean;
  onCheckIn: () => void;
  onCheckOut: () => void;
}

function CheckInButton({ job, isLoading, onCheckIn, onCheckOut }: CheckInButtonProps) {
  const theme: any = useTheme();

  return (
    <Grid item md={4} xs={12} textAlign="center" marginY={2}>
      {(!job || job?.endedAt) && (
        <Tooltip title="Check-In">
          <span>
            <IconButton
              aria-label="fingerprint"
              color="success"
              disabled={isLoading}
              sx={{
                backgroundColor: theme.palette.success.light,
                "&:hover": {
                  backgroundColor: theme.palette.success.main,
                  color: theme.palette.success.light,
                },
                borderRadius: "50%",
              }}
              onClick={onCheckIn}
            >
              <Fingerprint fontSize="large" />
              {isLoading && (
                <CircularProgress
                  size="45px"
                  thickness={2}
                  sx={{
                    animationDuration: "5s",
                    position: "absolute",
                    color: "inherit",
                  }}
                />
              )}
            </IconButton>
          </span>
        </Tooltip>
      )}
      {job?.createdAt && !job?.endedAt && (
        <Tooltip title="Check-Out">
          <span>
            <IconButton
              aria-label="fingerprint"
              color="error"
              disabled={isLoading}
              sx={{
                backgroundColor: theme.palette.error.light,
                "&:hover": {
                  backgroundColor: theme.palette.error.main,
                  color: theme.palette.error.light,
                },
                borderRadius: "50%",
              }}
              onClick={onCheckOut}
            >
              <Fingerprint fontSize="large" />
              {isLoading && (
                <CircularProgress
                  size="45px"
                  thickness={2}
                  sx={{
                    animationDuration: "5s",
                    position: "absolute",
                    color: "inherit",
                  }}
                />
              )}
            </IconButton>
          </span>
        </Tooltip>
      )}
    </Grid>
  );
}

export default CheckInButton;
