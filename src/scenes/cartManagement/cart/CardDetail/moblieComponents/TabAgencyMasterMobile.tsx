import React from "react"
import { inject, observer } from "mobx-react"
import withRouter from "@components/Layout/Router/withRouter"
import Stores from "@stores/storeIdentifier"
import { Button, Form, List } from "antd"
import { L, LNotification } from "@lib/abpUtility"
import CartStore from "@stores/cart/cartStore"
import { validateMessages } from "@lib/validation"
import rules from "@utils/validation"
import FormSelect from "@components/FormItem/FormSelect"

import agencyMatserService from "@services/agencyMaster/agencyMasterService"
import { CartAgencyCommissionEnum } from "@lib/enum"
import { DeleteOutlined } from "@ant-design/icons"
import modalConfirm from "@components/Modal/ModalConfirm"
import cartService from "@services/cart/cartService"

type Props = {
  cartId: number
  cartStore: CartStore
  isClear: boolean
  isEdit?: boolean
}

const TabAgencyMasterMobile: React.FC<Props> = ({
  cartId,
  cartStore,
  isClear,
  isEdit,
}) => {
  const [formRef] = Form.useForm()

  const [state, setState] = React.useState({
    filters: {
      isActive: true,
    },
    listAgencyMaster: [] as any,
    agencyCommissionType: CartAgencyCommissionEnum.Number,
  })

  const getListAgencyMaster = async () => {
    const result = await agencyMatserService.getListAgencyMaster({
      notInCartId: cartId,
    })

    setState({ ...state, listAgencyMaster: result })
  }

  React.useEffect(() => {
    if (isClear === true) {
      formRef.resetFields()
    }
    getAllAgencyMasterByCart()
    getListAgencyMaster()
  }, [])

  React.useEffect(() => {
    getAllAgencyMasterByCart()
    getListAgencyMaster()
  }, [cartId])

  const getAllAgencyMasterByCart = () => {
    cartStore.getAllAgencyMasterByCart({
      cartId: cartId,
      maxResultCount: 10000,
      skipCount: 0,
      ...state.filters,
    })
  }
  const onRemove = async (id: number) => {
    modalConfirm({
      title: LNotification("DO_YOU_WANT_TO_REMOVE_THIS_AGENCY_MASTER"),
      okText: L("BTN_CONFIRM"),
      cancelText: L("BTN_CANCEL"),
      onOk: async () => {
        await cartService.RemoveAgencyMaster({
          id: cartId,
          agencyMasterId: id,
        })

        getAllAgencyMasterByCart()
        getListAgencyMaster()
      },
    })
  }
  const onAssignAgencyMaster = async () => {
    const values = await formRef.validateFields()

    const body = {
      agencyMasterIds: values.agencyMasterIds,
      cartId: cartId,
      isActive: true,
      agencyCommissionType: state.agencyCommissionType,
    }
    await cartStore.assignAgencyMaster(body)
    formRef.resetFields()
    getAllAgencyMasterByCart()
    getListAgencyMaster()
  }

  const { isLoading, agenciesMaster } = cartStore

  return (
    <>
      {isEdit && (
        <Form
          className="mb-2"
          layout="vertical"
          form={formRef}
          validateMessages={validateMessages}
        >
          <div className="flex gap-1">
            <div className="flex-1">
              <FormSelect
                placeholder={L("CART_DETAIL_AGENCY_MASTER")}
                name="agencyMasterIds"
                options={state.listAgencyMaster}
                rule={rules.required}
                selectProps={{ mode: "multiple", maxTagCount: "responsive" }}
              />
            </div>

            <Button type="primary" onClick={onAssignAgencyMaster}>
              {L("ADD_AGENCY")}
            </Button>
          </div>
        </Form>
      )}
      <List
        dataSource={agenciesMaster.items}
        style={{ maxHeight: 300, overflow: "auto" }}
        itemLayout="horizontal"
        loading={isLoading}
        renderItem={(item: any) => (
          <div className="list-item-mobile">
            <span>{item?.agencyMaster?.name}</span>{" "}
            {isEdit && (
              <Button
                onClick={() => onRemove(item?.agencyMaster?.id)}
                type="text"
                size="small"
                icon={<DeleteOutlined />}
              />
            )}
          </div>
        )}
      />
    </>
  )
}

const TabAgencyMasterWithStores = inject(Stores.CartStore)(
  observer(TabAgencyMasterMobile)
)

export default withRouter(TabAgencyMasterWithStores)
