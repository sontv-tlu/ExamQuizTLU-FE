import {
  TeamOutlined,
  BookOutlined,
  FileTextOutlined,
  BarChartOutlined,
  LockOutlined,
} from '@ant-design/icons';

export const lecturerMenuItems = [
  { key: '/lecturer/students', icon: <TeamOutlined />, label: 'Quản lý sinh viên' },
  { key: '/lecturer/classes', icon: <BookOutlined />, label: 'Quản lý lớp' },
  { key: '/lecturer/tests', icon: <FileTextOutlined />, label: 'Quản lý bài test' },
  { key: '/lecturer/scores', icon: <BarChartOutlined />, label: 'Quản lý điểm' },
  { key: '/lecturer/change-password', icon: <LockOutlined />, label: 'Đổi mật khẩu' },
];
