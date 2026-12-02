import React, { useState } from "react"
import { Button, Dropdown } from "antd"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import ContractEventModal from "../detail"

import AppDataStore from "@stores/appDataStore"
import { ContractEventTypeEnum, ContractTypeEnum } from "@lib/enum"
interface Props {
  appDataStore: AppDataStore
  onConfirmRequest: (closedRequest) => void
  beforeUpdate?: (val?) => void

  contractDetail?: any
}

const ContractEventButton = inject(Stores.AppDataStore)(
  observer(({ contractDetail = {}, beforeUpdate, ...props }: Props) => {
    const [modalVisible, setModalVisible] = useState(false)
    const [type, setType] = useState<any>(undefined)

    const create = async (type) => {
      modalVisible
      setModalVisible(true)
      setType(type)
    }

    return (
      <>
        <Dropdown
          trigger={["click"]}
          menu={{
            items: [
              {
                key: "cancelDA",
                label: L("CONTRACT_EVENT_CANCEL_DA"),
                disabled:
                  contractDetail?.contractTypeId !== ContractTypeEnum.DA,
                onClick: () => {
                  create(ContractEventTypeEnum.DACancel)
                },
              },
              {
                key: "changeDAToSPA",
                label: L("CONTRACT_EVENT_CHANGE_DA_TO_SPA"),
                disabled:
                  contractDetail?.contractTypeId !== ContractTypeEnum.DA,
                onClick: () => {
                  create(ContractEventTypeEnum.DA2SPA)
                },
              },
              {
                key: "changeDAToLTL",
                label: L("CONTRACT_EVENT_CHANGE_DA_TO_LTL"),
                disabled:
                  contractDetail?.contractTypeId !== ContractTypeEnum.DA,
                onClick: () => {
                  create(ContractEventTypeEnum.DA2LTL)
                },
              },
              {
                key: "transferDA",
                label: L("CONTRACT_EVENT_TRANSFER_DA"),
                disabled:
                  contractDetail?.contractTypeId !== ContractTypeEnum.DA,
                onClick: () => {
                  create(ContractEventTypeEnum.DATransfer)
                },
              },
              {
                key: "cancelSPA",
                label: L("CONTRACT_EVENT_CANCEL_SPA"),
                disabled:
                  contractDetail?.contractTypeId !== ContractTypeEnum.SPA,
                onClick: () => {
                  create(ContractEventTypeEnum.SPACancel)
                },
              },
              {
                key: "transferSPA",
                label: L("CONTRACT_EVENT_TRANSFER_SPA"),
                disabled:
                  contractDetail?.contractTypeId !== ContractTypeEnum.SPA,
                onClick: () => {
                  create(ContractEventTypeEnum.SPATransfer)
                },
              },
              {
                key: "cancelLTL",
                label: L("CONTRACT_EVENT_CANCEL_LTL"),
                disabled:
                  contractDetail?.contractTypeId !== ContractTypeEnum.LTL,
                onClick: () => {
                  create(ContractEventTypeEnum.LTLCancel)
                },
              },
              {
                key: "transferLTL",
                label: L("CONTRACT_EVENT_TRANSFER_LTL"),
                disabled:
                  contractDetail?.contractTypeId !== ContractTypeEnum.LTL,
                onClick: () => {
                  create(ContractEventTypeEnum.LTLTransfer)
                },
              },
            ].filter((item: any) => !item?.disabled),
          }}
          placement="bottomLeft"
        >
          <Button type="primary">
            {L("CONTRACT_DETAIL_ACTION_CONTRACT_EVENT")}
          </Button>
        </Dropdown>

        <ContractEventModal
          visible={modalVisible}
          type={type}
          onCancel={() => {
            setModalVisible(false)
          }}
          onOk={() => {}}
          contractDetail={contractDetail}
        />
      </>
    )
  })
)

export default withRouter(ContractEventButton)
