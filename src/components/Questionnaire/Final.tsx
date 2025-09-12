/* eslint-disable @typescript-eslint/no-unused-vars */
import { Avatar, Box, Grid, GridProps, Typography } from "@mui/material";
import { template, templateStyle } from "../../assets/api/template";
import MainCard from "../../utils/ui-components/MainCard";

const template1: template = {
  body: {
    design: {
      background: {
        gradient: false,
        bgColor1: "#4e876a",
      },
    },
  },
  header: {
    enable: true,
    design: {                
      style: templateStyle.Type4,
      background: {
        gradient: false,
        bgColor1: "#cb4d4d",
      },
      logo: {
        src: "/logo192.png",
        width: 200,
        height: 130,
      },
      title: {
        font: "",
        style: [0, 1, 0],
        color: "#000000",
        size: 28,
      },
      subtitle: {
        font: "Arial",
        style: [0, 0, 0],
        color: "#000000",
        size: 16,
      },
    },
  },
};

const values = {
  header: {
    title: "User Consent for Advertisements",
    subtitle: "Your privacy matters to us",
  },
};

function FinalView() {
  // Body styling
  const Bimage = null;
  const Bbg = template1?.body?.design?.background || null;

  // Header styling
  const Hbg = template1?.header?.design?.background || null;
  const Hstyle = template1?.header?.design?.style || templateStyle.Type1;
  const Hlogo = template1?.header?.design?.logo || null;
  const Htitle = template1?.header?.design?.title || null;
  const Hsubtitle = template1?.header?.design?.subtitle || null;

  // Questionnaire styling
  const Qbg = null;
  const Qquestion = null;
  const Qsubtext = null;
  const Qanswers = null;

  // Footer styling
  const Fbg = null;
  const Flogo = null;
  const Fcompany = null;

  return (
    <Grid
      container
      sx={{
        backgroundColor: Bbg?.gradient ? undefined : Bbg?.bgColor1,
        opacity: 1,
        height: "100vh",
      }}
    >
      <Grid item xs={12}>
        <MainCard
          sx={{
            marginX: { xs: 2, sm: 6, md: 12, lg: 16 },
            marginY: 4,
          }}
        >
          {/* Header */}
          <Box
            sx={{
              borderRadius: 2,
              border: `1px solid ${Hbg?.bgColor1}`,
              p: { xs: 1, sm: 2 },
            }}
          >
            <Grid
              container
              spacing={2}
              {...HeaderPresets[Hstyle]}
              // alignItems="flex-start"
              // justifyContent="space-between"
              // flexDirection={"row-reverse"}
            >
              {/* Avatar / Image */}
              <Grid
                item
                xs={12}
                sm="auto"
                sx={{
                  display: "flex",
                  justifyContent: { xs: "center", sm: "flex-start" },
                }}
              >
                <Avatar
                  variant="rounded"
                  sx={{
                    width: {
                      xs: Math.round(0.7 * 0.7 * (Hlogo?.width || 100)),
                      sm: Math.round(0.7 * (Hlogo?.width || 100)),
                      md: Hlogo?.width || 100,
                    },
                    height: {
                      xs: Math.round(0.7 * 0.7 * (Hlogo?.height || 100)),
                      sm: Math.round(0.7 * (Hlogo?.height || 100)),
                      md: Hlogo?.height || 100,
                    },
                    bgcolor: `${Hbg?.bgColor1}2e`,
                    borderRadius: 2,
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <img
                    src={"/logo192.png"}
                    alt="Logo"
                    style={{
                      width: "60%",
                      height: "60%",
                      objectFit: "contain",
                      display: "block",
                    }}
                  />
                </Avatar>
              </Grid>

              {/* Text content */}
              <Grid
                item
                sx={{
                  display: "flex",
                  justifyContent: { xs: "center", sm: "flex-end" },
                }}
              >
                <Box
                  sx={{
                    textAlign: { xs: "center", sm: "left" },
                    paddingTop: { xs: 0, sm: 1, md: 2 },
                  }}
                >
                  <Typography
                    sx={{
                      fontFamily: Htitle?.font,
                      fontSize: {
                        xs: Math.round(0.8 * 0.8 * (Htitle?.size || 32)),
                        sm: Math.round(0.8 * (Htitle?.size || 32)),
                        md: Htitle?.size || 32,
                      },
                      fontStyle: Htitle?.style[0] ? "italic" : "normal",
                      fontWeight: Htitle?.style[1] ? "bold" : "regular",
                      textDecoration: Htitle?.style[2] ? "underline" : "none",
                    }}
                  >
                    {values.header.title}
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: Hsubtitle?.font,
                      fontSize: {
                        xs: Math.round(0.8 * 0.8 * (Hsubtitle?.size || 32)),
                        sm: Math.round(0.8 * (Hsubtitle?.size || 32)),
                        md: Hsubtitle?.size || 32,
                      },
                      fontStyle: Hsubtitle?.style[0] ? "italic" : "normal",
                      fontWeight: Hsubtitle?.style[1] ? "bold" : "regular",
                      textDecoration: Hsubtitle?.style[2]
                        ? "underline"
                        : "none",
                    }}
                  >
                    {values.header.subtitle}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>
          {/* Questionnaire */}
          {/* Footer */}
        </MainCard>
      </Grid>
    </Grid>
  );
}

export default FinalView;

const HeaderPresets: Record<string, Partial<GridProps>> = {
  type1: {
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  type2: {
    alignItems: "flex-start",
    justifyContent: "space-between",
    flexDirection: "row-reverse",
  },
  type3: {
    alignItems: "flex-start",
    justifyContent: "center",
  },
  type4: {
    alignItems: "flex-start",
    justifyContent: "center",
    flexDirection: "row-reverse",
  },
};

// const Header1 = () => {
//   return (
//     <Box
//       sx={{
//         borderRadius: 2,
//         border: "1px solid rgba(159, 89, 171,0.8)",
//         p: { xs: 1, sm: 2 },
//       }}
//     >
//       <Grid container spacing={2} alignItems="flex-start" justifyContent="space-between">
//         {/* Avatar / Image */}
//         <Grid item xs={12} sm="auto" sx={{ display: "flex", justifyContent: { xs: "center", sm: "flex-start" } }}>
//           <Avatar
//             variant="rounded"
//             sx={{
//               width: { xs: 98, sm: 140, md: 200 },
//               height: { xs: 64, sm: 91, md: 130 },
//               bgcolor: "rgba(159, 89, 171,0.18)",
//               borderRadius: 2,
//               flexShrink: 0,
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "center",
//             }}
//           >
//             <img
//               src={"/logo192.png"}
//               alt="Logo"
//               style={{ width: "60%", height: "60%", objectFit: "contain", display: "block" }}
//             />
//           </Avatar>
//         </Grid>

//         {/* Text content */}
//         <Grid
//           item
//           sx={{
//             display: "flex",
//             justifyContent: { xs: "center", sm: "flex-end" },
//           }}
//         >
//           <Box
//             sx={{
//               textAlign: { xs: "center", sm: "left" },
//               paddingTop: { xs: 0, sm: 1, md: 2 },
//             }}
//           >
//             <Typography
//               variant="h5"
//               sx={{
//                 fontWeight: 700,
//                 fontSize: { xs: "1rem", sm: "1.25rem", md: "1.5rem" },
//                 lineHeight: 1.1,
//               }}
//             >
//               User Lifestyle &amp; Preferences Survey
//             </Typography>
//             <Typography
//               variant="body2"
//               color="text.secondary"
//               sx={{ mt: 0.5, fontSize: { xs: "0.75rem", sm: "0.9rem" } }}
//             >
//               A personalized survey to know your desired technological world
//             </Typography>
//           </Box>
//         </Grid>
//       </Grid>
//     </Box>
//   );
// };

// const Header2 = () => {
//   <Box
//     sx={{
//       borderRadius: 2,
//       border: "1px solid rgba(159, 89, 171,0.8)",
//       p: { xs: 1, sm: 2 },
//     }}
//   >
//     <Grid container spacing={2} alignItems="flex-start" justifyContent="space-between" flexDirection={"row-reverse"}>
//       {/* Avatar / Image */}
//       <Grid item xs={12} sm="auto" sx={{ display: "flex", justifyContent: { xs: "center", sm: "flex-start" } }}>
//         <Avatar
//           variant="rounded"
//           sx={{
//             width: { xs: 98, sm: 140, md: 200 },
//             height: { xs: 64, sm: 91, md: 130 },
//             bgcolor: "rgba(159, 89, 171,0.18)",
//             borderRadius: 2,
//             flexShrink: 0,
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//           }}
//         >
//           <img
//             src={"/logo192.png"}
//             alt="Logo"
//             style={{ width: "60%", height: "60%", objectFit: "contain", display: "block" }}
//           />
//         </Avatar>
//       </Grid>

//       {/* Text content */}
//       <Grid
//         item
//         sx={{
//           display: "flex",
//           justifyContent: { xs: "center", sm: "flex-end" },
//         }}
//       >
//         <Box
//           sx={{
//             textAlign: { xs: "center", sm: "left" },
//             paddingTop: { xs: 0, sm: 1, md: 2 },
//           }}
//         >
//           <Typography
//             variant="h5"
//             sx={{
//               fontWeight: 700,
//               fontSize: { xs: "1rem", sm: "1.25rem", md: "1.5rem" },
//               lineHeight: 1.1,
//             }}
//           >
//             User Lifestyle &amp; Preferences Survey
//           </Typography>
//           <Typography
//             variant="body2"
//             color="text.secondary"
//             sx={{ mt: 0.5, fontSize: { xs: "0.75rem", sm: "0.9rem" } }}
//           >
//             A personalized survey to know your desired technological world
//           </Typography>
//         </Box>
//       </Grid>
//     </Grid>
//   </Box>;
// };
