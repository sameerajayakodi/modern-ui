import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DescriptionIcon from "@mui/icons-material/Description";
import GroupIcon from "@mui/icons-material/Group";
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

// Sample data
export const summaryData: SummaryCardData[] = [
  {
    title: "Total Questionnaires",
    value: 156,
    trend: "up",
    diff: 23,
    timeFrame: "vs last month",
    color: "#E3F2FD",
    iconColor: "#2196F3",
    icon: DescriptionIcon,
  },
  {
    title: "Total Responses",
    value: "12,847",
    trend: "up",
    diff: 15,
    timeFrame: "vs last month",
    color: "#FCE4EC",
    iconColor: "#E91E63",
    icon: GroupIcon,
  },
  {
    title: "Avg. Completion Rate",
    value: "78%",
    trend: "up",
    diff: 5,
    timeFrame: "vs last month",
    color: "#E8F5E9",
    iconColor: "#4CAF50",
    icon: CheckCircleIcon,
  },
  {
    title: "Active Surveys",
    value: 42,
    trend: "down",
    diff: 8,
    timeFrame: "vs last month",
    color: "#FFF3E0",
    iconColor: "#FF9800",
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
      name: "Email Campaigns",
      data: [120, 200, 148, 162, 178, 195, 210, 225, 240, 258, 275, 290],
      color: "#90CAF9",
    },
    {
      name: "SMS Surveys",
      data: [85, 92, 105, 118, 132, 145, 158, 172, 185, 198, 210, 225],
      color: "#FFCC80",
    },
    {
      name: "Web Forms",
      data: [65, 78, 85, 95, 110, 125, 140, 155, 170, 185, 195, 210],
      color: "#A5D6A7",
    },
    {
      name: "Social Media",
      data: [45, 52, 58, 65, 75, 85, 95, 105, 115, 125, 135, 145],
      color: "#CE93D8",
    },
  ],
};

export const donutData: DonutDataItem[] = [
  { label: "Completed", value: 68, color: "#2196F3" },
  { label: "Partial", value: 22, color: "#4CAF50" },
  { label: "Abandoned", value: 7, color: "#F44336" },
  { label: "In Progress", value: 3, color: "#FF9800" },
];

export const tableData: TableRowData[] = [
  {
    id: "1",
    name: "Customer Satisfaction Survey Q4 2024",
    questionnaireId: "QAD5832",
    responses: 1250,
    completion: 87,
    status: "Active",
    createdDate: "2024-10-01",
  },
  {
    id: "2",
    name: "Product Feedback - Mobile App v2.1",
    questionnaireId: "QAD26123",
    responses: 3420,
    completion: 92,
    status: "Active",
    createdDate: "2024-09-15",
  },
  {
    id: "3",
    name: "Market Research - E-commerce Trends",
    questionnaireId: "QAD66532",
    responses: 2156,
    completion: 78,
    status: "Active",
    createdDate: "2024-08-20",
  },
  {
    id: "4",
    name: "Employee Engagement Survey 2024",
    questionnaireId: "QAD76547",
    responses: 485,
    completion: 95,
    status: "Active",
    createdDate: "2024-11-01",
  },
  {
    id: "5",
    name: "Healthcare Provider Feedback",
    questionnaireId: "QAD88912",
    responses: 892,
    completion: 83,
    status: "Active",
    createdDate: "2024-07-10",
  },
  {
    id: "6",
    name: "Education Platform User Survey",
    questionnaireId: "QAD99345",
    responses: 1678,
    completion: 76,
    status: "Active",
    createdDate: "2024-06-05",
  },
  {
    id: "7",
    name: "Financial Services Customer Experience",
    questionnaireId: "QAD11234",
    responses: 734,
    completion: 89,
    status: "Active",
    createdDate: "2024-05-12",
  },
  {
    id: "8",
    name: "Retail Shopping Experience Survey",
    questionnaireId: "QAD44567",
    responses: 2156,
    completion: 71,
    status: "Active",
    createdDate: "2024-04-18",
  },
];
