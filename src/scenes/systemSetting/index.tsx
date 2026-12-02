import {
  BellOutlined,
  BorderlessTableOutlined,
  CommentOutlined,
  FileTextOutlined,
  ForwardOutlined,
  MailOutlined,
} from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import TemplatePrints from "@scenes/settingsManagement/templatePrints"
import MasterDataStore from "@stores/master-data/masterDataStore"
import Stores from "@stores/storeIdentifier"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
import ApprovalProcess from "./components/approvalProcess"

type IProps = {
  masterDataStore: MasterDataStore
}

const SystemSetting: React.FC<IProps> = inject(Stores.MasterDataStore)(
  observer(({ ...props }) => {
    const [activeTab, setActiveTab] = useState(menuItems.emailServer.val)

    useEffect(() => {
      const fetchData = async () => {}
      fetchData()
    }, [])
    const selectedMenu = menuItems[activeTab]
    return (
      <div className="flex h-100 w-100">
        <div style={{ width: 300 }} className="border h-100 bg-white">
          <div className="border-b p-2 text-semi-bold text-size-24 text-truncate">
            {L("SYSTEM_CONFIG_TITLE_MANAGER")}
          </div>
          <div className="">
            {Object.entries(menuItems).map(([key, value]) => (
              <div
                key={key}
                className={`p-2 pointer border-b hover:bg-gray-100 ${
                  activeTab === value.val && "bg-selected"
                }`}
                onClick={() => setActiveTab(value.val)}
              >
                <div className="flex gap-1">
                  <div className="text-primary text-large">{value.icon}</div>
                  <div>
                    <div className="text-semi-bold">{L(value.title)}</div>
                    <div className="mt-1">{L(value.subtitle)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div
          className=" flex column gap-2 p-2 flex-1"
          style={{ maxWidth: "calc(100% - 300px)" }}
        >
          <div className="text-semi-bold text-size-24">
            {L("" + selectedMenu?.title)}
          </div>

          {/* <div
            className="w-100 h-100"
            style={{
              display:
                activeTab === menuItems.emailServer.val ? "block" : "none",
              overflowY: "auto",
            }}
          >
            <EmailServer />
          </div> */}

          <div
            className="w-100 h-100"
            style={{
              display: activeTab === menuItems.workflow.val ? "block" : "none",
              overflowY: "auto",
            }}
          >
            <ApprovalProcess />
          </div>
          <div
            className="w-100 h-100"
            style={{
              display:
                activeTab === menuItems.printTemplate.val ? "block" : "none",
              overflowY: "auto",
            }}
          >
            <TemplatePrints />
          </div>
        </div>
      </div>
    )
  })
)

export default SystemSetting
const menuItems = {
  emailServer: {
    val: "emailServer",
    icon: <MailOutlined />,
    title: "SYSTEM_CONFIG_EMAIL_SERVER",
    subtitle: "SYSTEM_CONFIG_EMAIL_SERVER_DESC",
  },
  templateEmailSms: {
    val: "templateEmailSms",
    icon: <CommentOutlined />,
    title: "SYSTEM_CONFIG_EMAIL_SMS",
    subtitle: "SYSTEM_CONFIG_EMAIL_SMS_DESC",
  },

  notification: {
    val: "notification",
    icon: <BellOutlined />,
    title: "SYSTEM_CONFIG_NOTIFICATION",
    subtitle: "SYSTEM_CONFIG_NOTIFICATION_DESC",
  },
  workflow: {
    val: "workflow",
    icon: <ForwardOutlined />,
    title: "SYSTEM_CONFIG_WORKFLOW_APPROVAL",
    subtitle: "SYSTEM_CONFIG_WORKFLOW_APPROVAL_DESC",
  },
  printTemplate: {
    val: "printTemplate",
    icon: <FileTextOutlined />,
    title: "SYSTEM_CONFIG_PRINT_TEMPLATE",
    subtitle: "SYSTEM_CONFIG_PRINT_TEMPLATE_DESC",
  },
  autoCode: {
    val: "autoCode",
    icon: <BorderlessTableOutlined />,
    title: "SYSTEM_CONFIG_SIGNATURE_TEMPLATE",
    subtitle: "SYSTEM_CONFIG_SIGNATURE_TEMPLATE_DESC",
  },
}
