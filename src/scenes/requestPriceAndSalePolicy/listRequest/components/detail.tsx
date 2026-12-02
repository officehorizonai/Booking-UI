import React, { useState, useEffect, useRef } from "react"
import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import { Button, Tabs } from "antd"
import RequestInfo from "./requestInfo"
import PricingApprovalStore from "@stores/pricingApproval/pricingApprovalStore"
import ApprovalFlow from "@components/ApprovalFlow"
import { StatusTag } from "@lib/helper"
import { getOptionsFromEnum, RequestStatusEnum } from "@lib/enum"
const tabKeys = {
  info: "REQUEST_PRICE_INFO_TAB_CONTRACT_INFO",
  auditLog: "REQUEST_PRICE_INFO_TAB_AUDITLOG",
}
const requestStatusEnum = getOptionsFromEnum(
  RequestStatusEnum,
  "REQUEST_STATUS"
)

type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
  pricingApprovalStore: PricingApprovalStore
}

const RequestPriceDetailModal = inject(Stores.PricingApprovalStore)(
  observer((props: Props) => {
    const formRef = useRef<any>(null)
    const [isEdit, setIsEdit] = useState(false)
    const [salesPolicyId, setSalesPolicy] = useState(undefined)
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.info)

    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
        setIsEdit(props.id ? false : true)
      } else {
        setSalesPolicy(undefined)
      }
    }, [props.visible])

    const getDetail = async (id?: number) => {
      if (!id) {
        await props.pricingApprovalStore.initDetail()
        formRef.current?.resetFields()
        setIsEdit(true)
      } else {
        await props.pricingApprovalStore.get(id)
        await props.pricingApprovalStore.getOverview(id)

        formRef.current?.setFieldsValue({
          ...props.pricingApprovalStore.detailData,
        })
        setSalesPolicy(props.pricingApprovalStore.detailData.salesPolicyId)
      }
    }
    const changeTab = (tabKey: string) => {
      setTabActiveKey(tabKey)
    }

    const handleClose = () => {
      formRef.current?.resetFields()
      props.onCancel()
    }
    const handleSave = async () => {
      formRef.current?.validateFields().then(async (values: any) => {
        await props.pricingApprovalStore.createOrUpdate({
          ...values,
          id: props.id,
          requestId:
            props.pricingApprovalStore.detailData?.requestDetail?.requestId,
        })

        props.onCancel()
      })
    }

    const { visible } = props
    const {
      pricingApprovalStore: { detailData },
    } = props
    const requestStatus = requestStatusEnum.find(
      (item) => item.value === detailData?.requestDetail?.requestStatus
    )

    const isDraff =
      props.id &&
      detailData?.requestDetail?.requestStatus === RequestStatusEnum.DRAF
    return (
      <>
        <CustomDrawer
          title={
            detailData?.name ? (
              <div className="flex gap-2">
                <span>{detailData?.name} </span>{" "}
                <StatusTag value={requestStatus?.label} />
              </div>
            ) : (
              L("DETAIL_HEADER_REQUEST_PRICE_INFO")
            )
          }
          visible={visible}
          onClose={handleClose}
          onEdit={isDraff ? () => setIsEdit(true) : false}
          // onSave={props.id ? () => handleSave() : false}
          extraAction={
            <>
              {isEdit && (
                <Button
                  onClick={() => handleSave()}
                  size="middle"
                  type="primary"
                >
                  {L("NOTICE_BUTTON_SAVE")}
                </Button>
              )}

              <ApprovalFlow
                requestDetail={
                  props.pricingApprovalStore.detailData?.requestDetail
                }
                onConfirmRequest={(isCloseModal) => {
                  props.onOk()
                  if (isCloseModal) {
                    handleClose()
                  } else {
                    getDetail(props.id)
                  }
                }}
              />
            </>
          }
          isEdit={isEdit}
          isLoading={false}
        >
          {props.id ? (
            <>
              <Tabs
                activeKey={tabActiveKey}
                onTabClick={changeTab}
                className={" h-100"}
              >
                <Tabs.TabPane tab={L(tabKeys.info)} key={tabKeys.info}>
                  <RequestInfo
                    disable={!isEdit}
                    formRef={formRef}
                    id={props.id}
                    salesPolicyId={salesPolicyId}
                    visible={visible}
                  />
                </Tabs.TabPane>
              </Tabs>
            </>
          ) : (
            <div className="pd-1">
              <RequestInfo
                disable={!isEdit}
                formRef={formRef}
                id={undefined}
                visible={visible}
              />
            </div>
          )}
        </CustomDrawer>
      </>
    )
  })
)

export default withRouter(RequestPriceDetailModal)
