import "./index.less"

import SessionStore from "../../../stores/sessionStore"
// import LanguageSelect from "./LanguageSelect";
import NoticeIconView from "./NoticeIcon/NoticeIconView"
import withRouter from "../Router/withRouter"
import MyProfileSelect from "./MyProfile"
import LanguageSelect from "./LanguageSelect"
import { useIsMobile } from "@lib/helper"
import { Button, Image } from "antd"

import { CloseOutlined, MenuOutlined } from "@ant-design/icons"
import { useState } from "react"
import MenuDrawerMobile from "./MenuDrawerMobile"

export interface IHeaderProps {
  history?: any
  changeMenu: (value: any) => void
  sideBarState: any
  sessionStore: SessionStore
  collapsed?: any
  onCollapse: any
}
export interface IMenuItemProps {
  name: string
  path?: any
  icon?: any
  isGroup?: boolean
  children?: any
  history: any
  permission?: string
}

const Header = (props: IHeaderProps) => {
  const isMobile = useIsMobile()
  // const navigate = useNavigate()
  const [isOpenMobileMenu, setIsOpenMobileMenu] = useState(false)
  return (
    <>
      <div className={"header-container"}>
        {isMobile ? (
          <div
            className="wrap-header"
            style={{ justifyContent: "space-between" }}
          >
            <Image
              className="wrap-avatar"
              preview={false}
              alt={"profile"}
              src={"/assets/images/large-logo.png"}
              width={"60%"}
            />
            <Button
              type="text"
              onClick={() =>
                setIsOpenMobileMenu((prev) => {
                  return !prev
                })
              }
              icon={isOpenMobileMenu ? <CloseOutlined /> : <MenuOutlined />}
            ></Button>
          </div>
        ) : (
          <div className="wrap-header">
            <div className="wrap-profile"></div>
            <div className="flex gap-2">
              <LanguageSelect wrapClass="wrap-item" placement={"bottomLeft"} />

              <NoticeIconView history={props.history} wrapClass="wrap-noti" />

              <MyProfileSelect wrapClass="wrap-item " />
            </div>
          </div>
        )}
      </div>
      <MenuDrawerMobile
        visible={isOpenMobileMenu}
        onClose={() => setIsOpenMobileMenu(false)}
      />
    </>
  )
}

export default withRouter(Header)
