// import ApartmentRoundedIcon from "@mui/icons-material/ApartmentRounded";
// import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";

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
//   approve_leaves: (
//     <svg
//       xmlns="http://www.w3.org/2000/svg"
//       strokeWidth=".4"
//       stroke="currentColor"
//       width="18"
//       height="18"
//       fill="currentColor"
//       className="bi bi-calendar4-week"
//       viewBox="0 0 16 16"
//     >
//       <path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5M2 2a1 1 0 0 0-1 1v1h14V3a1 1 0 0 0-1-1zm13 3H1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1z" />
//       <path d="M11 7.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5zm-3 0a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5zm-2 3a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5zm-3 0a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5z" />
//     </svg>
//   ),
//   user_management: (
//     <svg
//       xmlns="http://www.w3.org/2000/svg"
//       width="18"
//       height="18"
//       fill="currentColor"
//       className="bi bi-people-fill"
//       viewBox="0 0 16 16"
//       strokeWidth=".4"
//       stroke="currentColor"
//     >
//       <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5.784 6A2.24 2.24 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.3 6.3 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5" />
//     </svg>
//   ),
//   company: <ApartmentRoundedIcon />,
//   profile: <ManageAccountsIcon />,
//   designation: (
//     <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-person-fill-gear" viewBox="0 0 16 16">
//       <path d="M11 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0m-9 8c0 1 1 1 1 1h5.256A4.5 4.5 0 0 1 8 12.5a4.5 4.5 0 0 1 1.544-3.393Q8.844 9.002 8 9c-5 0-6 3-6 4m9.886-3.54c.18-.613 1.048-.613 1.229 0l.043.148a.64.64 0 0 0 .921.382l.136-.074c.561-.306 1.175.308.87.869l-.075.136a.64.64 0 0 0 .382.92l.149.045c.612.18.612 1.048 0 1.229l-.15.043a.64.64 0 0 0-.38.921l.074.136c.305.561-.309 1.175-.87.87l-.136-.075a.64.64 0 0 0-.92.382l-.045.149c-.18.612-1.048.612-1.229 0l-.043-.15a.64.64 0 0 0-.921-.38l-.136.074c-.561.305-1.175-.309-.87-.87l.075-.136a.64.64 0 0 0-.382-.92l-.148-.045c-.613-.18-.613-1.048 0-1.229l.148-.043a.64.64 0 0 0 .382-.921l-.074-.136c-.306-.561.308-1.175.869-.87l.136.075a.64.64 0 0 0 .92-.382zM14 12.5a1.5 1.5 0 1 0-3 0 1.5 1.5 0 0 0 3 0" />
//     </svg>
//   ),
//   attandace_records: (
//     <svg
//       xmlns="http://www.w3.org/2000/svg"
//       strokeWidth=".4"
//       stroke="currentColor"
//       width="18"
//       height="18"
//       fill="currentColor"
//       className="bi bi-calendar-check"
//       viewBox="0 0 16 16"
//     >
//       <path d="M10.854 7.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7.5 9.793l2.646-2.647a.5.5 0 0 1 .708 0" />
//       <path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5M1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4z" />
//     </svg>
//   ),

//   payroll: (
//     <svg
//       xmlns="http://www.w3.org/2000/svg"
//       strokeWidth=".4"
//       // stroke="currentColor"
//       width="18"
//       height="18"
//       fill="currentColor"
//       className="bi bi-bank"
//       viewBox="0 0 16 16"
//     >
//       <path d="m8 0 6.61 3h.89a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5H15v7a.5.5 0 0 1 .485.38l.5 2a.498.498 0 0 1-.485.62H.5a.498.498 0 0 1-.485-.62l.5-2A.5.5 0 0 1 1 13V6H.5a.5.5 0 0 1-.5-.5v-2A.5.5 0 0 1 .5 3h.89zM3.777 3h8.447L8 1zM2 6v7h1V6zm2 0v7h2.5V6zm3.5 0v7h1V6zm2 0v7H12V6zM13 6v7h1V6zm2-1V4H1v1zm-.39 9H1.39l-.25 1h13.72z" />
//     </svg>
//   ),
// };

// // ==============================|| UTILITIES MENU ITEMS ||============================== //

// const company = {
//   id: "user-management",
//   title: "Company Management",
//   type: "group",
//   role: [1],
//   children: [
//     {
//       id: "/company",
//       title: "Client Company",
//       type: "item",
//       url: "/company",
//       icon: icons.company,
//       role: [1],
//       breadcrumbs: false,
//     },
//     {
//       id: "/user-profile",
//       title: "User Profiles",
//       type: "item",
//       url: "/user-profile",
//       icon: icons.profile,
//       role: [1],
//       breadcrumbs: false,
//     },
//     // {
//     //   id: "/staff/attendance-records",
//     //   title: "Attendance Records",
//     //   type: "item",
//     //   url: "/staff/attendance-records",
//     //   icon: icons.attandace_records,
//     //   role: [1, 2, 3, 4],
//     //   breadcrumbs: false,
//     // },
//     // {
//     //   id: "/staff/attendance",
//     //   title: "Attendance Summery",
//     //   type: "item",
//     //   url: "/staff/attendance",
//     //   icon: icons.designation,
//     //   role: [1, 2, 3, 4],
//     //   breadcrumbs: false,
//     // },
//     // {
//     //   id: "/staff/payroll",
//     //   title: "Payroll",
//     //   type: "item",
//     //   url: "/staff/payroll",
//     //   icon: icons.payroll,
//     //   role: [1, 3, 4],
//     //   breadcrumbs: false,
//     // },
//   ],
// };

// export default company;
