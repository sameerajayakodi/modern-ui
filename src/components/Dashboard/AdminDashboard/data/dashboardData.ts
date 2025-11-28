import AssignmentIcon from "@mui/icons-material/Assignment";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PeopleIcon from "@mui/icons-material/People";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

export interface SummaryCardData {
  title: string;
  value: string | number;
  trend: "up" | "down";
  diff: number;
  timeFrame: string;
  color: string;
  iconColor: string;
  icon: React.ComponentType<any>;
}

export interface ChartSeries {
  name: string;
  data: number[];
  color: string;
}

export interface ChartData {
  categories: string[];
  series: ChartSeries[];
}

export interface DonutDataItem {
  label: string;
  value: number;
  color: string;
}

export interface TableRowData {
  id: string;
  name: string;
  questionnaireId: string;
  responses: number;
  completion: number;
  status: string;
  createdDate: string;
}

// Sample data with purple theme
export const summaryData: SummaryCardData[] = [
  {
    title: "Total Questionnaires",
    value: 234,
    trend: "up",
    diff: 18,
    timeFrame: "vs last month",
    color: "#f3e8ff", // Light purple
    iconColor: "#8a38f5", // Purple
    icon: AssignmentIcon,
  },
  {
    title: "Total Responses",
    value: "15,642",
    trend: "up",
    diff: 12,
    timeFrame: "vs last month",
    color: "#d1fae5", // Light green
    iconColor: "#10b981", // Green
    icon: PeopleIcon,
  },
  {
    title: "Avg. Completion Rate",
    value: "82%",
    trend: "up",
    diff: 4,
    timeFrame: "vs last month",
    color: "#dbeafe", // Light blue
    iconColor: "#3b82f6", // Blue
    icon: CheckCircleIcon,
  },
  {
    title: "Active Questionnaires",
    value: 56,
    trend: "up",
    diff: 7,
    timeFrame: "vs last month",
    color: "#fef3c7", // Light yellow
    iconColor: "#f59e0b", // Orange/Yellow
    icon: TrendingUpIcon,
  },
];

export const chartData: ChartData = {
  categories: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ],
  series: [
    {
      name: "WhatsApp",
      data: [145, 178, 195, 210, 225, 248, 265, 282, 298, 315, 332, 350],
      color: "#8a38f5", // Purple
    },
    {
      name: "Web Portal",
      data: [95, 112, 125, 138, 152, 168, 185, 202, 218, 235, 248, 265],
      color: "#10b981", // Green
    },
    {
      name: "SMS",
      data: [68, 82, 95, 108, 122, 135, 148, 162, 175, 188, 198, 215],
      color: "#f59e0b", // Orange
    },
    {
      name: "SDK",
      data: [42, 55, 68, 78, 92, 105, 118, 132, 145, 158, 168, 182],
      color: "#3b82f6", // Blue
    },
  ],
};

export const donutData: DonutDataItem[] = [
  { label: "Active", value: 45, color: "#10b981" }, // Green
  { label: "Draft", value: 28, color: "#f59e0b" }, // Orange
  { label: "Completed", value: 18, color: "#8a38f5" }, // Purple
  { label: "Paused", value: 6, color: "#6b7280" }, // Gray
  { label: "Archived", value: 3, color: "#ef4444" }, // Red
];

export const tableData: TableRowData[] = [
  {
    id: "1",
    name: "Customer Satisfaction Survey 2025",
    questionnaireId: "2548",
    responses: 1850,
    completion: 89,
    status: "ACTIVE",
    createdDate: "2025-01-15",
  },
  {
    id: "2",
    name: "Product Feedback - Mobile App v3.2",
    questionnaireId: "3762",
    responses: 2430,
    completion: 92,
    status: "ACTIVE",
    createdDate: "2025-01-10",
  },
  {
    id: "3",
    name: "Employee Engagement Survey Q1",
    questionnaireId: "4891",
    responses: 845,
    completion: 78,
    status: "ACTIVE",
    createdDate: "2025-01-05",
  },
  {
    id: "4",
    name: "Healthcare Provider Assessment",
    questionnaireId: "5123",
    responses: 1256,
    completion: 85,
    status: "PAUSED",
    createdDate: "2024-12-28",
  },
  {
    id: "5",
    name: "Market Research - E-commerce Trends",
    questionnaireId: "6347",
    responses: 3120,
    completion: 94,
    status: "COMPLETED",
    createdDate: "2024-12-20",
  },
  {
    id: "6",
    name: "Education Platform User Experience",
    questionnaireId: "7456",
    responses: 1678,
    completion: 81,
    status: "ACTIVE",
    createdDate: "2024-12-15",
  },
  {
    id: "7",
    name: "Financial Services Customer Feedback",
    questionnaireId: "8592",
    responses: 892,
    completion: 76,
    status: "DRAFT",
    createdDate: "2024-12-10",
  },
  {
    id: "8",
    name: "Retail Shopping Experience Survey",
    questionnaireId: "9634",
    responses: 2145,
    completion: 88,
    status: "ACTIVE",
    createdDate: "2024-12-05",
  },
  {
    id: "9",
    name: "Travel Industry Customer Insights",
    questionnaireId: "1847",
    responses: 1534,
    completion: 83,
    status: "ACTIVE",
    createdDate: "2024-11-28",
  },
  {
    id: "10",
    name: "Restaurant Dining Experience Feedback",
    questionnaireId: "2956",
    responses: 967,
    completion: 79,
    status: "COMPLETED",
    createdDate: "2024-11-20",
  },
];
