import { Button } from "antd";
import { appConfig } from "@/config/app";
import { useNavigate } from "react-router";
import { PageStatus } from "@/components/PageStatus";

export function NotFound() {
  const navigate = useNavigate();

  return (
    <PageStatus
      status="404"
      title="页面不存在"
      description="请检查访问地址，或返回工作台。"
      actions={<Button type="primary" onClick={() => navigate(appConfig.home.path)}>返回工作台</Button>}
    />
  );
}

export default NotFound;
