import { useState } from "react";
import {
  Card,
  Form,
  Input,
  Button,
  Row,
  Col,
  Tag,
  Avatar,
  Result,
  Spin,
  message,
} from "antd";
import { ArrowLeftOutlined, SaveOutlined } from "@ant-design/icons";
import { useParams } from "react-router";
import { useUserDetail } from "@/api/user";
import useAuth from "@/hooks/useAuth";
import { useRouteNavigate } from "@/hooks/useRouteNavigate";
import { accessPolicies, canAccess } from "@/routes/permission";
import NotFound from "@/pages/NotFound";
import PermissionDenied from "@/pages/PermissionDenied";
import styles from "./UserDetail.module.css";

interface UserFormData {
  name: string;
  email: string;
  phone: string;
  department: string;
  role: string;
}

function UserDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useRouteNavigate();
  const { user } = useAuth();
  const { data: profile, error, mutate } = useUserDetail(id);
  const [form] = Form.useForm();
  const [isEditing, setIsEditing] = useState(false);
  const canEdit = canAccess(user, accessPolicies.userEdit);
  const editing = canEdit && isEditing;

  const handleSubmit = async (values: UserFormData) => {
    if (!editing) return;
    console.log("保存用户:", values);
    message.success("保存成功");
    setIsEditing(false);
  };

  const handleCancel = () => {
    form.resetFields();
    setIsEditing(false);
  };

  if (error?.status === 403) return <PermissionDenied />;
  if (!id || error?.status === 404) return <NotFound />;
  if (error) {
    return (
      <Result
        status="error"
        title="无法加载用户资料"
        subTitle={error.message}
        extra={<Button onClick={() => void mutate()}>重试</Button>}
      />
    );
  }
  if (!profile) return <Spin size="large" />;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate("/users")}
          className={styles.backBtn}
        >
          返回用户列表
        </Button>
      </div>

      <Row gutter={24}>
        <Col xs={24} lg={8}>
          <Card className={styles.profileCard}>
            <div className={styles.profileHeader}>
              <Avatar size={80} style={{ backgroundColor: "#1677ff" }}>
                {profile.nickname?.[0] ?? profile.username[0]}
              </Avatar>
              <h2 className={styles.profileName}>用户 #{profile.id}</h2>
              {profile.roles.map((role) => <Tag key={role} color="blue">{role}</Tag>)}
            </div>
            <div className={styles.profileStats}>
              <div className={styles.statItem}>
                <span className={styles.statValue}>128</span>
                <span className={styles.statLabel}>操作次数</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statValue}>3</span>
                <span className={styles.statLabel}>角色变更</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statValue}>15</span>
                <span className={styles.statLabel}>登录天数</span>
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={16}>
          <Card
            title="基本信息"
            extra={
              canEdit && !editing && (
                <Button type="primary" onClick={() => setIsEditing(true)}>
                  编辑资料
                </Button>
              )
            }
            className={styles.formCard}
          >
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              initialValues={{
                name: profile.nickname ?? profile.username,
                email: profile.email,
                phone: profile.phone,
                department: profile.department,
                role: profile.roles.join("、"),
              }}
            >
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="姓名"
                    name="name"
                    rules={[
                      {
                        required: true,
                        message: "请输入姓名",
                      },
                    ]}
                  >
                    <Input disabled={!editing} />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="邮箱"
                    name="email"
                    rules={[
                      {
                        required: true,
                        message: "请输入邮箱",
                      },
                      {
                        type: "email",
                        message: "请输入有效邮箱",
                      },
                    ]}
                  >
                    <Input disabled={!editing} />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item label="手机号" name="phone">
                    <Input disabled />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item label="部门" name="department">
                    <Input disabled={!editing} />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item label="角色" name="role">
                    <Input disabled={!editing} />
                  </Form.Item>
                </Col>
              </Row>

              {editing && (
                <div className={styles.formActions}>
                  <Button onClick={handleCancel}>取消</Button>
                  <Button
                    type="primary"
                    htmlType="submit"
                    icon={<SaveOutlined />}
                  >
                    保存
                  </Button>
                </div>
              )}
            </Form>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default UserDetail;
