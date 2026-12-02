import "./AppLayout.less"

import * as React from "react"
import { Routes, Route, useLocation, useNavigate } from "react-router-dom"
import { Helmet } from "react-helmet-async" // Use Helmet instead of DocumentTitle
import Header from "./Header"
import { Layout } from "antd"
import ProtectedRoute from "./Router/ProtectedRoute"
import { portalLayouts } from "./Router/router.config"
import utils from "../../utils/utils"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import { sidebarStatus } from "@lib/appconst"
import NoSider from "./SiderMenu/noSider"
import SiderMenu from "./SiderMenu"
import NotFoundPage from "@components/NotFoundPage"
import SessionStore from "@stores/sessionStore"
import AppDataStore from "@stores/appDataStore"
import { useIsMobile } from "@lib/helper"

const { Content } = Layout
interface IProps {
  sessionStore: SessionStore
  appDataStore: AppDataStore
}

const AppLayout = inject(
  Stores.SessionStore,
  Stores.AppDataStore
)(
  observer((props: IProps) => {
    const [collapsed, setCollapsed] = React.useState(false)
    const [sideBarState, setSideBarState] = React.useState(sidebarStatus.menu)
    const isMobile = useIsMobile()

    const location = useLocation()
    const navigate = useNavigate()
    const { sessionStore } = props
    React.useEffect(() => {
      const localCollapsed = JSON.parse(
        localStorage.getItem("systemCollapsed") || "false"
      )
      setCollapsed(localCollapsed)
    }, [])

    React.useEffect(() => {
      localStorage.setItem("systemCollapsed", JSON.stringify(collapsed))
    }, [collapsed])
    React.useEffect(() => {
      if (sessionStore?.appSettingConfiguration?.isReminderCreateFeePackage) {
        navigate(portalLayouts.feePackage.path)
      }

      if (location.pathname === "/app-setting") {
        setSideBarState(sidebarStatus.setting)
      }
    }, [location.pathname, sessionStore, navigate])

    React.useEffect(() => {
      initMasterData()
    }, [])

    const initMasterData = () => {
      Promise.all([
        props.appDataStore.getListProject(),
        props.appDataStore.getListTower(),
        props.appDataStore.getCountries({}),
        props.appDataStore.getListSource(),

        props.appDataStore.GetListUnitStatus({}),
        props.appDataStore.GetListView(),
        props.appDataStore.GetListPropertyType(""),

        props.appDataStore.getListAgencyMaster(),
        props.appDataStore.getListTownShip(),
        props.appDataStore.getListBookingStatus(),


        props.appDataStore.getListUnitType(),
      ]).catch(console.error)
    }

    const onCollapse = () => {
      setCollapsed(!collapsed)
    }

    const onChangeMenu = (value) => {
      setSideBarState(value)
    }

    return (
      <>
        <Helmet>
          <title>{utils.getPageTitle(location.pathname)}</title>
        </Helmet>

        <Layout className="h-100 container-style-custom">
          {sideBarState === sidebarStatus.setting && <NoSider />}
          <SiderMenu
            sessionStore={sessionStore}
            path=""
            onCollapse={onCollapse}
            collapsed={collapsed}
          />
          <Layout
            className="site-layout"
            style={{
              marginLeft:
                sideBarState !== 2
                  ? collapsed || isMobile
                    ? 0
                    : window.innerWidth < 600
                      ? window.innerWidth
                      : 0
                  : 0,
            }}
          >
            <Header
              changeMenu={onChangeMenu}
              sessionStore={sessionStore}
              onCollapse={() =>
                setCollapsed(sideBarState !== 2 ? !collapsed : true)
              }
              sideBarState={sideBarState}
              collapsed={sideBarState !== 2 ? collapsed : true}
              history={navigate} // Replacing history with navigate function
            />

            <Content className="h-100">
              <Routes>
                {Object.keys(portalLayouts).map((route, index) => {
                  const Child = portalLayouts[route].component
                  return (
                    <Route
                      key={index}
                      path={portalLayouts[route].path}
                      element={
                        <ProtectedRoute
                          permission={portalLayouts[route].permission}
                        >
                          <Child />
                        </ProtectedRoute>
                      }
                    />
                  )
                })}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Content>

            {/*   <Footer>
              <div className="flex space-between">
                <span> ©{new Date().getFullYear()} Created by SDJ </span>
                <div className="flex gap-4">
                  <a> License </a>
                  <a> More themes </a>
                  <a> Documents </a>
                  <a> Supports </a>
                </div>
              </div>
            </Footer>*/}
          </Layout>
        </Layout>
      </>
    )
  })
)

export default AppLayout
