import "./index.less"
import React from "react"
import { Layout, Menu } from "antd"

const { Sider } = Layout

interface Props {
  id?: any
}

const NoSider = (props: Props) => {
  return (
    <Sider
      trigger={null}
      className={"sidebar"}
      collapsed={false}
      width={0}
      style={{
        overflow: "auto",
        height: "100vh",
        position: "fixed",
        left: "64px",
        padding: "0 1px",
      }}
    >
      <div style={{ height: 50 }} />

      <Menu
        mode="inline"
        inlineIndent={15}
        style={{ marginTop: "20px" }}
        id={"menu-side-bar"}
      ></Menu>
    </Sider>
  )
}

export default NoSider
