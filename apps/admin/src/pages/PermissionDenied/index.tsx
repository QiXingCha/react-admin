import { Button } from "antd";
import { appConfig } from "@/config/app";
import { useTabActions } from "@react-admin/tabs";
import { PageStatus } from "@/components/PageStatus";

function PermissionDenied() {
  const { openTab } = useTabActions();

  return (
    <PageStatus
      status="403"
      title="没有访问权限"
      description="如需访问此页面，请联系系统管理员。"
      actions={<Button type="primary" onClick={() => openTab(appConfig.home.path)}>返回工作台</Button>}
    />
  );
}

export default PermissionDenied;
