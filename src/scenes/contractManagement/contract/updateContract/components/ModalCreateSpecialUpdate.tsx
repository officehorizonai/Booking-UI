import withRouter from "@components/Layout/Router/withRouter"
import ModalCustom from "@components/ModalCustom/ModalCustom"
import { L } from "@lib/abpUtility"
import { formatNumber } from "@lib/helper"
import ContractStore from "@stores/contract/contractStore"
import Stores from "@stores/storeIdentifier"
import { Card, Col, Row } from "antd"
import { inject, observer } from "mobx-react"
import React, { useEffect, useState } from "react"
import { Checkbox, Divider } from "antd"
import type { CheckboxProps } from "antd"
import PromotionProgramStore from "@stores/promotionProgram/promotionProgramStore"
import { ReactComponent as Dolar } from "@assets/icons/dolar.svg"
import { PercentageOutlined } from "@ant-design/icons"
import "./style.less"

type Props = {
  isShow: boolean
  onClose: () => void
  onOk: (list: any[]) => void
  dataSelect: any[]
  contractStore: ContractStore
  promotionProgramStore: PromotionProgramStore
}

const ModalCreateSpecialUpdate = inject(
  Stores.AppDataStore,
  Stores.SalePolicyStore,
  Stores.ContractStore,
  Stores.PromotionProgramStore
)(
  observer((props: Props) => {
    const { unitUsePromation } = props.contractStore
    const { listSpecialPromotion } = props.promotionProgramStore
    const [checkedList, setCheckedList] = useState<string[]>([])
    const checkAll = listSpecialPromotion.length === checkedList.length

    const indeterminate =
      checkedList.length > 0 &&
      checkedList.length < listSpecialPromotion?.length

    useEffect(() => {
      if (props.isShow) {
        console.log(props.dataSelect)

        setCheckedList(
          props.dataSelect
            .filter((item) => item.type === "special")
            .map((item) => item.id)
        )
      }
    }, [props.isShow])

    const onChange = (list: string[]) => {
      setCheckedList(list)
    }

    const onCheckAllChange: CheckboxProps["onChange"] = (e) => {
      setCheckedList(
        e.target.checked ? listSpecialPromotion?.map((item) => item?.id) : []
      )
    }

    const onSave = () => {
      const promotionsIsSelected = listSpecialPromotion
        .filter((item) => checkedList.includes(item.id))
        .map((item) => ({
          ...item,
          isSelect: true,
        }))

      console.log("dataSelect", props.dataSelect)
      console.log("promotionsIsSelected", promotionsIsSelected)
      const dataSelect = [...props.dataSelect, ...promotionsIsSelected]
      props.onOk(dataSelect)
    }

    return (
      <ModalCustom
        width={600}
        isOpen={props.isShow}
        onClose={props.onClose}
        onOk={onSave}
        title={"LIST_PROMOTION_SPECIAL"}
      >
        <Card>
          <Row gutter={[16, 16]}>
            <Col span={12} className="d-flex flex-column">
              <span className=" text-size-16 mb-1" style={{ color: "#64748B" }}>
                {L("CONTRACT_CREATE_DU_AN")}
              </span>
              <span>{unitUsePromation?.project?.projectName}</span>
            </Col>
            <Col span={12} className="d-flex flex-column">
              <span className=" text-size-16 mb-1" style={{ color: "#64748B" }}>
                {L("CONTRACT_CREATE_THAP")}
              </span>
              <span>{unitUsePromation?.tower?.name}</span>
            </Col>
            <Col span={12} className="d-flex flex-column">
              <span className=" text-size-16 mb-1" style={{ color: "#64748B" }}>
                {L("CONTRACT_CREATE_TEN_SAN_PHAM")}
              </span>
              <span>{unitUsePromation?.label ?? "-"}</span>
            </Col>
            <Col span={12} className="d-flex flex-column">
              <span className=" text-size-16 mb-1" style={{ color: "#64748B" }}>
                {L("CONTRACT_CREATE_GIA_SAN_PHAM")}
              </span>
              <span>{formatNumber(unitUsePromation?.price) ?? "-"}</span>
            </Col>
          </Row>
        </Card>

        <Card className="mt-2">
          <Checkbox
            indeterminate={indeterminate}
            onChange={onCheckAllChange}
            checked={checkAll}
          >
            Check all
          </Checkbox>
          <Divider style={{ margin: "8px 0px" }} />
          <Checkbox.Group
            value={checkedList}
            style={{ width: "100%" }}
            onChange={onChange}
          >
            <Row gutter={[16, 8]}>
              {listSpecialPromotion
                ?.filter(
                  (item) =>
                    item?.unit === unitUsePromation?.unitId ||
                    item?.isUsed === false
                )
                .map((item) => (
                  <Col span={24} key={item.id}>
                    <Checkbox
                      value={item.id}
                      className="custom-checkbox-promotion"
                    >
                      <div>{item.name}</div>
                      <div>
                        {item?.amount
                          ? formatNumber(item.amount)
                          : item?.percentage}{" "}
                        {item?.amount ? (
                          <Dolar />
                        ) : (
                          <PercentageOutlined style={{ color: "#AC9D64" }} />
                        )}
                      </div>
                    </Checkbox>
                  </Col>
                ))}
            </Row>
          </Checkbox.Group>
        </Card>
      </ModalCustom>
    )
  })
)

export default withRouter(ModalCreateSpecialUpdate)
