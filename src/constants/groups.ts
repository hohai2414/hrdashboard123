import { GroupMapping } from '../types';

export const GROUP_BUSINESS: GroupMapping = {
  groupName: 'Phát Triển Kinh Doanh & Sản Phẩm',
  departments: [
    'Phân tích kinh doanh & Báo cáo',
    'Business Analytics',
    'Product Owner & Design',
    'R&D (Research & Development)',
    'Project Management',
  ],
  keywords: [
    'kinh doanh', 'business', 'analytics', 'phân tích', 'báo cáo', 'report',
    'product', 'sản phẩm', 'design', 'thiết kế', 'UX', 'UI',
    'R&D', 'research', 'development', 'nghiên cứu', 'phát triển',
    'project', 'dự án', 'quản lý dự án', 'PM', 'PO', 'product owner',
    'marketing', 'sales', 'bán hàng', 'chiến lược', 'strategy',
    'tư vấn', 'consultant', 'kế hoạch', 'planning',
  ],
};

export const GROUP_TECH: GroupMapping = {
  groupName: 'Kỹ Thuật & Vận Hành',
  departments: [
    'Tech Spec & CTO',
    'Phát triển Backend & Frontend',
    'QC (Quality Control)',
    'Operation Logistics',
  ],
  keywords: [
    'kỹ thuật', 'tech', 'technology', 'CTO', 'technical',
    'backend', 'frontend', 'fullstack', 'developer', 'lập trình', 'dev',
    'software', 'phần mềm', 'engineer', 'kỹ sư',
    'QC', 'QA', 'quality', 'chất lượng', 'kiểm thử', 'test', 'tester',
    'operation', 'vận hành', 'logistics', 'hậu cần', 'kho', 'warehouse',
    'DevOps', 'infra', 'infrastructure', 'hạ tầng', 'server', 'cloud',
    'data', 'database', 'dữ liệu', 'system', 'hệ thống', 'IT',
    'support', 'hỗ trợ kỹ thuật', 'helpdesk',
  ],
};

export const ALL_GROUPS = [GROUP_BUSINESS, GROUP_TECH];

export const UNCLASSIFIED_GROUP = 'Chưa phân loại';

// Column detection keywords
export const DEPT_COLUMN_KEYWORDS = [
  'phòng ban', 'bộ phận', 'phòng', 'ban', 'department', 'dept',
  'đơn vị', 'khoa', 'tổ', 'nhóm', 'division', 'unit', 'section',
];

export const NAME_COLUMN_KEYWORDS = [
  'họ tên', 'họ và tên', 'tên', 'name', 'full name', 'fullname',
  'nhân viên', 'employee', 'staff',
];

export const POSITION_COLUMN_KEYWORDS = [
  'chức vụ', 'chức danh', 'vị trí', 'position', 'title', 'job title',
  'role', 'vai trò', 'ngạch', 'hạng',
];

export const EDUCATION_COLUMN_KEYWORDS = [
  'trình độ', 'học vấn', 'bằng cấp', 'education', 'degree',
  'qualification', 'chuyên môn',
];

export const STATUS_COLUMN_KEYWORDS = [
  'trạng thái', 'tình trạng', 'status', 'state',
  'hợp đồng', 'contract', 'loại',
];

export const DATE_COLUMN_KEYWORDS = [
  'ngày', 'date', 'thời gian', 'time', 'năm', 'year',
  'tháng', 'month', 'ngày vào', 'ngày sinh', 'start date',
];

export const GROUP_COLORS = {
  [GROUP_BUSINESS.groupName]: {
    primary: '#6366f1',
    gradient: 'from-indigo-500 to-purple-600',
    bg: 'bg-indigo-500/10',
    text: 'text-indigo-400',
    border: 'border-indigo-500/30',
  },
  [GROUP_TECH.groupName]: {
    primary: '#06b6d4',
    gradient: 'from-cyan-500 to-blue-600',
    bg: 'bg-cyan-500/10',
    text: 'text-cyan-400',
    border: 'border-cyan-500/30',
  },
  'Chưa phân loại': {
    primary: '#f59e0b',
    gradient: 'from-amber-500 to-orange-600',
    bg: 'bg-amber-500/10',
    text: 'text-amber-400',
    border: 'border-amber-500/30',
  },
};
