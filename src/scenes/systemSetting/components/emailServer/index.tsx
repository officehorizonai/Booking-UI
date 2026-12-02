import { PlusCircleFilled } from "@ant-design/icons"
import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import SystemConfigurationStore from "@stores/system/SystemConfigurationStore"
import { Button, Card, Spin } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
import EmailServerForm from "./emailServerForm"

type IProps = {
  systemConfigurationStore: SystemConfigurationStore
}

const EmailServer: React.FC<IProps> = inject(Stores.SystemConfigurationStore)(
  observer(({ ...props }) => {
    const [selectedId, setSelectedId] = useState<any>(null)
    useEffect(() => {
      getListEmailServer()
    }, [])

    const getListEmailServer = async () => {
      await props.systemConfigurationStore.getListEmailSenderProfile({})
    }

    const {
      systemConfigurationStore: {
        isLoading,
        isLoadingDetail,
        emailSenderProfiles,
      },
    } = props

    return (
      <div className="w-100 h-100 flex gap-2">
        <div style={{ width: 252 }} className="h-100">
          <Card>
            <div className={"flex column gap-1 h-100"}>
              <div className="flex space-between center-items border-b ">
                <div>{L("EMAIL_SERVER_LIST_EMAIL")}</div>
                <Button
                  onClick={() => setSelectedId(undefined)}
                  type="text"
                  icon={<PlusCircleFilled />}
                />
              </div>
              <Spin spinning={isLoading}>
                {(emailSenderProfiles ?? []).map((item: any) => {
                  const isSelected = selectedId === item?.id
                  return (
                    <div
                      className={` p-1 pointer flex center-items gap-1 rounded-lg ${
                        isSelected ? "bg-selected" : ""
                      }  ${!item.isActive && "text-red"}`}
                      key={item.id}
                      onClick={() => setSelectedId(item?.id)}
                    >
                      <div className="text-truncate-1" title={item?.name}>
                        {item?.name}
                      </div>
                    </div>
                  )
                })}
              </Spin>
            </div>
          </Card>
        </div>
        <div className="h-100 flex-1" style={{ minWidth: 100 }}>
          <Spin spinning={isLoadingDetail}>
            <EmailServerForm id={selectedId} onSave={getListEmailServer} />
          </Spin>
        </div>
      </div>
    )
  })
)
export default withRouter(EmailServer)
