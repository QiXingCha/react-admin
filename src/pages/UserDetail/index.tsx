import { Button, Card, Descriptions, Result, Space, Spin, Tag } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { useParams } from "react-router";
import { useUserDetail } from "@/api/user";
import { useRouteNavigate } from "@/hooks/useRouteNavigate";
import NotFound from "@/pages/NotFound";
import PermissionDenied from "@/pages/PermissionDenied";
import styles from "./UserDetail.module.css";

function UserDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useRouteNavigate();
  const { data: profile, error, mutate } = useUserDetail(id);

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
    <section className={styles.container}>
      <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate("/users")}>
        返回用户列表
      </Button>
      <Card title={<h1 className={styles.title}>{profile.nickname || profile.username}</h1>}>
        <Descriptions
          column={{ xs: 1, sm: 2 }}
          items={[
            { key: "username", label: "用户名", children: profile.username },
            { key: "id", label: "用户 ID", children: profile.id },
            { key: "email", label: "邮箱", children: profile.email ?? "—" },
            { key: "phone", label: "手机号", children: profile.phone ?? "—" },
            { key: "department", label: "部门", children: profile.department ?? "—" },
            {
              key: "roles",
              label: "角色",
              children: (
                <Space wrap>
                  {profile.roles.map((role) => <Tag key={role} color="blue">{role}</Tag>)}
                </Space>
              ),
            },
          ]}
        />
      </Card>
    </section>
  );
}

export default UserDetail;
