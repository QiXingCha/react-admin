import { useState } from "react";
import { Button, Dropdown } from "antd";
import { BgColorsOutlined } from "@ant-design/icons";
import { getSkinId, skins } from "@/theme/skins";
import { useSkin } from "@/theme/skinContext";
import styles from "./SkinPicker.module.css";

const items = Object.entries(skins).map(([key, { label, colors }]) => ({
  key,
  label: (
    <span className={styles.option}>
      <span className={styles.swatch} style={{ backgroundColor: colors.primary }} aria-hidden="true" />
      {label}
    </span>
  ),
}));

export function SkinPicker({ className }: { className?: string }) {
  const { skin, selectSkin } = useSkin();
  const [open, setOpen] = useState(false);

  return (
    <Dropdown
      menu={{
        items,
        selectable: true,
        selectedKeys: [skin],
        onClick: ({ key }) => selectSkin(getSkinId(key)),
      }}
      trigger={["click"]}
      placement="bottomRight"
      autoFocus
      open={open}
      onOpenChange={setOpen}
    >
      <Button
        className={className}
        type="text"
        icon={<BgColorsOutlined aria-hidden="true" />}
        aria-label={`切换皮肤，当前为${skins[skin].label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        title={`当前皮肤为${skins[skin].label}`}
      >
        <span>皮肤</span>
      </Button>
    </Dropdown>
  );
}
