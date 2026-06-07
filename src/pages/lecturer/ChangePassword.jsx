import { Form, Input, Button, Card, message } from 'antd';
import MainLayout from '../../components/MainLayout';
import { authAPI } from '../../api';
import { lecturerMenuItems } from './menuItems';

const ChangePassword = () => {
  const [form] = Form.useForm();

  const onFinish = async (values) => {
    await authAPI.changePassword({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
    });
    message.success('Đổi mật khẩu thành công');
    form.resetFields();
  };

  return (
    <MainLayout menuItems={lecturerMenuItems} title="Đổi mật khẩu">
      <Card style={{ maxWidth: 500 }}>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="currentPassword" label="Mật khẩu hiện tại" rules={[{ required: true }]}>
            <Input.Password />
          </Form.Item>
          <Form.Item name="newPassword" label="Mật khẩu mới" rules={[{ required: true, min: 6, message: 'Tối thiểu 6 ký tự' }]}>
            <Input.Password />
          </Form.Item>
          <Form.Item
            name="confirmPassword"
            label="Xác nhận mật khẩu mới"
            dependencies={['newPassword']}
            rules={[
              { required: true },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) return Promise.resolve();
                  return Promise.reject(new Error('Mật khẩu không khớp'));
                },
              }),
            ]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">Đổi mật khẩu</Button>
          </Form.Item>
        </Form>
      </Card>
    </MainLayout>
  );
};

export default ChangePassword;
