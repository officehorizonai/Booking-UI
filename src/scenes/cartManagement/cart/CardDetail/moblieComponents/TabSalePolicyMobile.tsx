import { inject, observer } from "mobx-react"
import withRouter from "@components/Layout/Router/withRouter"
import Stores from "@stores/storeIdentifier"
import { Button, Collapse, Modal } from "antd"
import { L } from "@lib/abpUtility"
import FormSelect from "@components/FormItem/FormSelect"

import {
  DeleteOutlined,
  ProductOutlined,
  TagsOutlined,
} from "@ant-design/icons"
import AppDataStore from "@stores/appDataStore"
import { useEffect, useState } from "react"
import salePolicyService from "@services/salePolicy/salePolicyService"
import { sanitizeHtml } from "@lib/helper"
const { Panel } = Collapse

type Props = {
  appDataStore: AppDataStore
  isEdit?: boolean
  values?: any
  projectId?: number
}

const TabSalePolicyMobile: React.FC<Props> = ({
  appDataStore,
  isEdit,
  values,
  projectId,
}) => {
  const [listSalePolicies, setListSalePolicies] = useState<any>([])
  const [data, setData] = useState<any>([])
  const [modalTitle, setModalTitle] = useState("")
  const [modalContent, setModalContent] = useState<any>(null)
  const [modalVisible, setModalVisible] = useState(false)
  useEffect(() => {
    if (values) setData(values || [])
  }, [values])
  useEffect(() => {
    if (projectId && isEdit) getListSalePolicies(projectId)
  }, [projectId])
  const getListSalePolicies = async (projectId?: number) => {
    const result = await salePolicyService.getList({ projectId })

    setListSalePolicies(result)
  }

  const getDataSalePolicy = (values) => {
    const listData = values.map((id) =>
      listSalePolicies.find((p) => p.id === id)
    )

    setData(listData)
  }
  const onRemove = async (id: number) => {
    setData(data.filter((item: any) => item.id !== id))
  }
  const handleItemClick = (item: any) => {
    setModalTitle(item?.label || item?.name)
    setModalContent(
      <div
        dangerouslySetInnerHTML={{
          __html: sanitizeHtml(item?.description) || L("NO_DESCRIPTION"),
        }}
      />
    )
    setModalVisible(true)
  }
  const { } = appDataStore

  return (
    <>
      {isEdit && (
        <>
          <FormSelect
            // options={listSalePolicies?.map((item) => ({
            //   label: item.name,
            //   value: item.id,
            // }))}
            options={listSalePolicies?.map((item) => ({
              label: item.name,
              value: item.id,
            }))}
            disabled={!isEdit}
            placeholder={L("CART_DETAIL_SALE_POLICY")}
            name="salesPolicyIds"
            selectProps={{ mode: "multiple", showSearch: false }}
            onChange={(value) => getDataSalePolicy(value)}

          // rule={[...rules.required]}
          />
        </>
      )}
      <Collapse className="collapse-mobile">
        {data?.map((item: any) => (
          <Panel
            header={item.name}
            key={item.id}
            extra={
              isEdit ? (
                <Button
                  type="text"
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation()
                    onRemove(item.id)
                  }}
                  icon={<DeleteOutlined />}
                />
              ) : null
            }
          >
            <div className="flex column gap-1">
              <div
                onClick={() => handleItemClick(item)}
                className="pb-1 border-b link"
              >
                {item.name}
              </div>
              <div className="pb-1 border-b">
                {item?.paymentSchedules?.map((item) => (
                  <div
                    onClick={() => handleItemClick(item)}
                    className="link"
                    key={`payment-${item?.id}`}
                  >
                    <TagsOutlined className="text-primary" /> {item?.name}
                  </div>
                ))}
              </div>
              <div>
                {item?.promotions?.map((item) => (
                  <div
                    onClick={() => handleItemClick(item)}
                    className="link"
                    key={`payment-${item?.id}`}
                  >
                    <ProductOutlined style={{ color: "#8268DF" }} />{" "}
                    {item?.name}
                  </div>
                ))}
              </div>
            </div>
          </Panel>
        ))}
      </Collapse>
      <Modal
        title={modalTitle}
        open={modalVisible}
        style={{ top: 20 }}
        onCancel={() => setModalVisible(false)}
        footer={null}
        className="modal-content"
      >
        {modalContent}
      </Modal>
    </>
  )
}

const SalePolicyMobile = inject(Stores.AppDataStore)(
  observer(TabSalePolicyMobile)
)

export default withRouter(SalePolicyMobile)
