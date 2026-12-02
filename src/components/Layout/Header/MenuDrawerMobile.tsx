import React from "react"
import { Drawer, List, Segmented } from "antd"
import { portalLayouts } from "../Router/router.config"
import { LMainMenu } from "@lib/abpUtility"
import "./menuDrawer.less"
import userService from "@services/administrator/user/userService"
import { useNavigate } from "react-router-dom"

interface MenuDrawerMobileProps {
  visible: boolean
  onClose: () => void
}

const MenuDrawerMobile: React.FC<MenuDrawerMobileProps> = ({
  visible,
  onClose,
}) => {
  const languages: any = abp.localization.languages || []
  const currentLanguage = abp.localization.currentLanguage.name
  const navigate = useNavigate()
  const menuItems: any[] = [
    {
      key: portalLayouts.cartManagement.path,
      label: LMainMenu(portalLayouts.cartManagement.name),
    },
    {
      key: portalLayouts.reservation.path,
      label: LMainMenu(portalLayouts.reservation.name),
    },
  ]
  const changeLanguage = async (languageName: string) => {
    await userService.changeLanguage({ languageName })

    abp.utils.setCookieValue(
      "Abp.Localization.CultureName",
      languageName,
      new Date(new Date().getTime() + 5 * 365 * 86400000), //5 year
      abp.appPath
    )

    window.location.reload()
  }
  const menuSelect = (key) => {
    console.log("Menu clicked:", key)
    navigate(key)
    onClose()
  }

  return (
    <Drawer
      title={null}
      placement="right"
      closable={false}
      onClose={onClose}
      open={visible}
      rootClassName="menu-drawer-mobile-container"
    >
      <div>
        <Segmented
          className="full-width-segmented"
          value={currentLanguage}
          size="large"
          options={languages.map((lang: any) => ({
            value: lang.name,
            label: lang.name?.toUpperCase(),
          }))}
          onChange={(value: any) => changeLanguage(value.toString())}
        />
      </div>

      {/* Menu content */}

      <List
        dataSource={menuItems}
        renderItem={(item: any) => (
          <List.Item>
            <div
              onClick={() => menuSelect(item.key)}
              className="text-size-24 text-semi-bold py-1 w-100"
            >
              {item?.label}
            </div>
          </List.Item>
        )}
      />
    </Drawer>
  )
}

export default MenuDrawerMobile
