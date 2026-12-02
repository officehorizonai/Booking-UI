import {
  CloseOutlined,
  EditOutlined,
  LeftOutlined,
  SaveOutlined,
} from "@ant-design/icons"
import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import type { PortalProps } from "@rc-component/portal"
import { Button, Drawer, Spin } from "antd"
import React, { useEffect, useState } from "react"
import "./drawerStyle.less"
type Props = {
  title?: any
  visible: boolean
  onClose?: any
  onEdit?: any
  onSave?: any
  onCreate?: () => void
  getContainer?: PortalProps["getContainer"]
  isEdit?: boolean
  updatePermission: boolean
  isLoading?: boolean
  widthDrawer?: string
  extraAction?: any
  showTitle?: any
  onCancelEdit?: () => void
  isDrawerLoading?: boolean
}

const CustomDrawer = ({
  showTitle = true,
  updatePermission = true,
  isDrawerLoading,
  ...props
}: React.PropsWithChildren<Props>) => {
  const [drawerWidth, setDrawerWidth] = useState(0)
  const menubarWidth = JSON.parse(
    localStorage.getItem("systemCollapsed") || "false"
  )
    ? 80
    : 256
  useEffect(() => {
    const updateWidth = () => {
      setDrawerWidth(window.innerWidth - menubarWidth)
    }

    updateWidth() // Cập nhật lần đầu
    window.addEventListener("resize", updateWidth) // Lắng nghe sự kiện resize

    return () => window.removeEventListener("resize", updateWidth) // Cleanup
  }, [menubarWidth])

  return (
    <Drawer
      title={
        showTitle ? (
          <span
            style={{
              fontWeight: 800,
              justifyItems: "start",
              display: "flex",
              alignItems: "center",
            }}
          >
            <Button
              ghost
              onClick={() => props.onClose()}
              size="middle"
              icon={<LeftOutlined />}
            ></Button>
            &ensp; &ensp;
            {props.title}
          </span>
        ) : undefined
      }
      push={false}
      placement="right"
      maskClosable={!props.isEdit}
      closable={false}
      rootClassName="custom-drawer"
      className={props.isEdit ? "drawer-box-shadow" : ""}
      onClose={() => {
        // setIsEdit(false),
        props.onClose()
      }}
      open={props.visible}
      // getContainer={false}
      width={drawerWidth < 600 ? "100%" : props.widthDrawer ?? drawerWidth}
      extra={
        <>
          <div className="flex gap-2">
            {props.extraAction && props.extraAction}
            {props.onCancelEdit && props.isEdit && (
              <Button
                onClick={props.onCancelEdit}
                size="middle"
                title={L("BTN_CANCEL")}
              >
                <CloseOutlined
                  className="text-semi-bold text-primary"
                  style={{ strokeWidth: 2 }}
                />
              </Button>
            )}
            {props.onCreate && (
              <Button
                onClick={props.onCreate}
                size="middle"
                type="primary"
                loading={props.isLoading}
                icon={<SaveOutlined />}
                title={L("BTN_ADD_NEW")}
              />
            )}
            {!props.onCreate &&
              ((props.onEdit && !props.isEdit) ||
                (props.onSave && props.isEdit)) && (
                <>
                  {updatePermission && (
                    <Button
                      loading={props.isLoading}
                      onClick={() => {
                        props.isEdit ? props.onSave() : props.onEdit()
                      }}
                      size="middle"
                      type={props.isEdit ? "primary" : "default"}
                      icon={props.isEdit ? <SaveOutlined /> : <EditOutlined />}
                    ></Button>
                  )}
                </>
              )}
          </div>
        </>
      }
      getContainer={props.getContainer}
    >
      {isDrawerLoading ? (
        <div
          style={{
            width: "100%",
            height: "100%",
            justifyContent: "center",
            alignItems: "center",
            display: "flex",
          }}
        >
          <Spin size="large" />
        </div>
      ) : (
        props.children
      )}
    </Drawer>
  )
}

export default withRouter(CustomDrawer)
