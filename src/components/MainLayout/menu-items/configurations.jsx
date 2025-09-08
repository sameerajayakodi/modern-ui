// import TheaterComedyIcon from '@mui/icons-material/TheaterComedy';
// import PaymentsIcon from '@mui/icons-material/Payments';
// import HubIcon from '@mui/icons-material/Hub';
// import WatchOffIcon from '@mui/icons-material/WatchOff';
// import AssuredWorkloadIcon from '@mui/icons-material/AssuredWorkload';
// import SettingsIcon from '@mui/icons-material/Settings';
// import AlignHorizontalLeftIcon from '@mui/icons-material/AlignHorizontalLeft';

// const icons = {
//   default_message: (
//     <svg
//       xmlns="http://www.w3.org/2000/svg"
//       width="20"
//       height="20"
//       fill="currentColor"
//       className="bi bi-chat-left-text"
//       viewBox="0 0 14 18"
//       stroke="currentColor"
//       strokeWidth=".5"
//     >
//       <path d="M14 1a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H4.414A2 2 0 0 0 3 11.586l-2 2V2a1 1 0 0 1 1-1zM2 0a2 2 0 0 0-2 2v12.793a.5.5 0 0 0 .854.353l2.853-2.853A1 1 0 0 1 4.414 12H14a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2z" />
//       <path d="M3 3.5a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 0 1h-9a.5.5 0 0 1-.5-.5M3 6a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 0 1h-9A.5.5 0 0 1 3 6m0 2.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5" />
//     </svg>
//   ),
//   settings: <SettingsIcon />,
//   user_management: (
//     <svg
//       xmlns="http://www.w3.org/2000/svg"
//       width="20"
//       height="20"
//       fill="currentColor"
//       className="bi bi-people"
//       viewBox="0 0 16 16"
//       strokeWidth=".4"
//       stroke="currentColor"
//     >
//       <path d="M15 14s1 0 1-1-1-4-5-4-5 3-5 4 1 1 1 1zm-7.978-1L7 12.996c.001-.264.167-1.03.76-1.72C8.312 10.629 9.282 10 11 10c1.717 0 2.687.63 3.24 1.276.593.69.758 1.457.76 1.72l-.008.002-.014.002zM11 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4m3-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0M6.936 9.28a6 6 0 0 0-1.23-.247A7 7 0 0 0 5 9c-4 0-5 3-5 4q0 1 1 1h4.216A2.24 2.24 0 0 1 5 13c0-1.01.377-2.042 1.09-2.904.243-.294.526-.569.846-.816M4.92 10A5.5 5.5 0 0 0 4 13H1c0-.26.164-1.03.76-1.724.545-.636 1.492-1.256 3.16-1.275ZM1.5 5.5a3 3 0 1 1 6 0 3 3 0 0 1-6 0m3-2a2 2 0 1 0 0 4 2 2 0 0 0 0-4" />
//     </svg>),
//   mask_management: <TheaterComedyIcon />,
//   ratecard: <PaymentsIcon />,
//   channels: <HubIcon />,
//   blackout: <WatchOffIcon />,
//   tax: <AssuredWorkloadIcon />,
//   other: <AlignHorizontalLeftIcon />,
// };

// // ==============================|| UTILITIES MENU ITEMS ||============================== //

// const configurations = {
//   id: "config",
//   title: "Configurations",
//   type: "group",
//   permissionIndex: [2],
//   children: [
//     // {
//     //   id: "/config",
//     //   title: "Configurations",
//     //   type: "collapse",
//     //   icon: icons.settings,
//     //   role: [1,3],
//     //   children: [
//         {
//           id: "/config/template-message",
//           title: "Template Message",
//           type: "item",
//           url: "/config/template-message",
//           icon: icons.default_message,
//           permissionIndex: [2],
//           breadcrumbs: false,
//         },
//         // {
//         //   id: "/config/ratecard",
//         //   title: "Rate Cards",
//         //   type: "item",
//         //   url: "/config/ratecard",
//         //   icon: icons.ratecard,
//         //   role: [1],
//         //   breadcrumbs: false,
//         // },
//         // {
//         //   id: "/config/channel",
//         //   title: "Channel Management",
//         //   type: "item",
//         //   url: "/config/channel",
//         //   icon: icons.channels,
//         //   role: [1],
//         //   breadcrumbs: false,
//         // },
//         // {
//         //   id: "/config/other",
//         //   title: "Other Configurations",
//         //   type: "item",
//         //   url: "/config/other",
//         //   icon: icons.other,
//         //   role: [1],
//         //   breadcrumbs: false,
//         // },
//         // {
//         //   id: "/config/blackout-time",
//         //   title: "Blackout Time",
//         //   type: "item",
//         //   url: "/config/blackout-time",
//         //   icon: icons.blackout,
//         //   role: [1],
//         //   breadcrumbs: false,
//         // },
//         // {
//         //   id: "/config/tax-management",
//         //   title: "Tax Management",
//         //   type: "item",
//         //   url: "/config/tax-management",
//         //   icon: icons.tax,
//         //   role: [1],
//         //   breadcrumbs: false,
//         // },
//       // ]
//     // },
//     // {
//     //   id: "/config/user-management",
//     //   title: "User Management",
//     //   type: "item",
//     //   url: "/config/user-management",
//     //   icon: icons.user_management,
//     //   role: [1],
//     //   breadcrumbs: false,
//     // },
//     // {
//     //   id: "/config/default-message",
//     //   title: "Default Messages",
//     //   type: "item",
//     //   url: "/config/default-message",
//     //   icon: icons.default_message,
//     //   role: [1],
//     //   breadcrumbs: false,
//     // },
//   ],
// };

// export default configurations;
