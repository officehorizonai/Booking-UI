import React, { useEffect, useState } from "react"

import { Button, Col, Form, Row } from "antd"
import { L } from "@lib/abpUtility"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"

import rules from "@utils/validation"

import FormSelect from "@components/FormItem/FormSelect"
import agencyMasterService from "@services/agencyMaster/agencyMasterService"
import _ from "lodash"
import ContractStore from "@stores/contract/contractStore"
import FormDatePicker from "@components/FormItem/FormDatePicker"
import FormInput from "@components/FormItem/FormInput"
import FormNumber from "@components/FormItem/FormNumber"
import Checkbox from "antd/es/checkbox/Checkbox"
import AppDataStore from "@stores/appDataStore"
import unitService from "@services/projects/unitService"
import SalePolicyStore from "@stores/salePolicy/salePolicyStore"

interface IProps {
  contractStore: ContractStore
  appDataStore: AppDataStore
  salePolicyStore: SalePolicyStore
  unitInfo?: any
  bookingInfo?: any
  disable: boolean
  formRef: any
  isEdit?: boolean
}

const FormAgency = inject(
  Stores.ContractStore,
  Stores.AppDataStore,
  Stores.SalePolicyStore
)(
  observer((props: IProps) => {
    const [listAgencyMaster, setListAgencyMaster] = useState<any>([])
    const [listUser, setListUser] = useState<any>([])
    const [listTower, setListTower] = useState<any[]>(props.appDataStore.towers)
    const [listUnit, setlistUnit] = useState<any[]>([])
    const [viewMore, setViewMore] = useState<boolean>(false)

    useEffect(() => {
      if (props.bookingInfo) {
        getUsers(props.bookingInfo?.agencyMasterId)
      }

      getAgencyMasters({})
    }, [])

    const toggleViewMore = () => {
      setViewMore(!viewMore)
    }

    const getAgencyMasters = async (keyword) => {
      const res = await agencyMasterService.getListAgencyMaster({})
      const list = [...res]?.map((i) => {
        return { id: i.id, name: i.name }
      })

      setListAgencyMaster(list)
    }
    const handleSearchAgencyMasters = _.debounce((keyword) => {
      getAgencyMasters(keyword)
    }, 200)
    const getUsers = async (agencyMasterId) => {
      if (agencyMasterId) {
        const res = await agencyMasterService.getAllUserByTradingFloorId({
          maxResultCount: 100,
          skipCount: 0,
          isActive: true,
          agencyMasterId: agencyMasterId,
        })
        const users = [...res.items]?.map((item) => {
          return { ...item, id: item?.userId, name: item?.user?.name }
        })
        setListUser(users)
      } else {
        setListUser([])
      }
      if (props.isEdit === false) {
        props.formRef.setFieldValue("staffId", undefined)
      }
    }

    const getInfoStaff = async (staffId) => {
      const infoStaff = listUser.find((item) => item?.id === staffId)

      if (infoStaff) {
        props.formRef.setFieldsValue({
          salesUnitEmail: infoStaff?.user?.emailAddress,
          salesUnitPhoneNumber: infoStaff?.user?.phoneNumber,
        })
      }
    }

    const onGetListTower = (projectId) => {
      if (projectId) {
        const newListTower = props.appDataStore.towers.filter(
          (item) => item?.projectId === projectId
        )
        setListTower(newListTower)
      } else {
        setListTower(props.appDataStore.towers)
      }

      props.formRef.setFieldValue("towerId", undefined)
      props.formRef.setFieldValue("unitId", undefined)
    }

    const getListUnit = async (towerId) => {
      const projectId = props.formRef.getFieldValue("projectId")
      const result = await unitService.getListForContract({
        projectIds: [projectId],
        towerId: towerId,
      })

      const newListUnit = result.map((item) => ({
        project: item?.project,
        tower: item?.tower,
        id: item?.id,
        label: item?.unitName,
        fullUnitCode: item?.fullUnitCode,
        price: item?.price,
        unitTypeId: item?.unitTypeId,
        landUseFee: item?.landUseFee,
      }))

      setlistUnit(newListUnit)
    }

    const onChangeUnit = (unitId) => {
      const infoUnit = listUnit.find((item) => item?.id === unitId)

      if (infoUnit) {
        props.contractStore.setUnitUsePromation(infoUnit)

        props.formRef.setFieldsValue({
          unitTypeId: infoUnit?.unitTypeId,
          price: infoUnit?.price,
          landUseFee: infoUnit?.landUseFee,
        })
      }
    }

    const {
      appDataStore: { projects, unitTypes },
    } = props

    return (
      <Row gutter={[8, 0]}>
        <Col sm={{ span: 6 }}>
          <FormSelect
            label={L("CONTRACT_BOOKING_CREATE_DON_VI_BAN_HANG")}
            name="agencyMasterId"
            rule={rules.required}
            options={listAgencyMaster}
            onSearch={handleSearchAgencyMasters}
            disabled={props.bookingInfo ? true : false}
            onChange={(value) => {
              getUsers(value)
            }}
          />
        </Col>
        <Col span={6}>
          <FormDatePicker
            rule={rules.required}
            name="orderCreatedDate"
            label={L("CONTRACT_BOOKING_CREATE_NGAY_TAO_DON_HANG")}
          />
        </Col>
        <Col span={12}></Col>
        <Col sm={{ span: 6 }}>
          <FormSelect
            label={L("CONTRACT_BOOKING_CREATE_NV_PHU_TRACH")}
            name="staffId"
            rule={rules.required}
            onChange={(val) => getInfoStaff(val)}
            options={listUser}
            disabled={props.disable}
          />
        </Col>
        <Col span={6}>
          <FormInput
            disabled
            rules={rules.emailAddress}
            name="salesUnitEmail"
            label={L("CONTRACT_BOOKING_CREATE_NV_PHU_TRACH_EMAIL")}
          />
        </Col>
        <Col span={6}>
          <FormInput
            disabled
            rules={rules.phoneNumber}
            name="salesUnitPhoneNumber"
            label={L("CONTRACT_BOOKING_CREATE_NV_PHU_TRACH_SDT")}
          />
        </Col>
        <Col span={6}>
          <FormInput
            rules={rules.normalText}
            name="salesUnitDepartment"
            label={L("CONTRACT_BOOKING_CREATE_NV_PHU_TRACH_PHONG_BAN")}
          />
        </Col>
        <Col span={24} className="py-2">
          <span
            style={{
              color: "#AC9D64",
              fontSize: 15,
              fontWeight: 600,
            }}
          >
            {L("CONTRACT_BOOKING_INFO_THONG_TIN_SAN_PHAM")}
          </span>
        </Col>

        <Col span={6}>
          <FormSelect
            disabled={props.bookingInfo ? true : false}
            rule={rules.required}
            name="projectId"
            label={L("CONTRACT_CREATE_DU_AN")}
            options={projects.map((item) => ({
              id: item?.item?.id,
              value: item?.id,
              label: `${item?.projectCode} - ${item?.projectName}`,
            }))}
            onChange={(val) => onGetListTower(val)}
          />
        </Col>
        <Col span={6}>
          <FormSelect
            disabled={props.bookingInfo ? true : false}
            name="towerId"
            label={L("CONTRACT_CREATE_THAP")}
            options={listTower}
            onChange={(val) => getListUnit(val)}
          />
        </Col>
        <Col span={6}>
          <FormSelect
            disabled={props.bookingInfo ? true : false}
            rule={rules.required}
            name="unitId"
            label={L("CONTRACT_CREATE_TEN_SAN_PHAM")}
            options={
              props.bookingInfo
                ? [props.unitInfo].map((item) => ({
                    id: item?.id,
                    label: item?.unitName,
                  }))
                : listUnit
            }
            onChange={(val) => onChangeUnit(val)}
          />
        </Col>
        <Col span={6}>
          <FormNumber
            disabled
            name="price"
            label={L("CONTRACT_CREATE_GIA_SAN_PHAM")}
          />
        </Col>

        {viewMore && (
          <>
            <Col span={6}>
              <FormInput
                disabled
                name="fullUnitCode"
                label={L("CONTRACT_CREATE_MA_SAN_PHAM")}
              />
            </Col>
            <Col span={6}>
              <FormInput
                disabled
                name="fullUnitCode"
                label={L("CONTRACT_CREATE_MA_CAN_HO")}
              />
            </Col>
            <Col span={6}>
              <FormInput
                disabled
                name="CONTRACT_CREATE_CAN_SO"
                label={L("CONTRACT_CREATE_CAN_SO")}
              />
            </Col>

            <Col span={6}>
              <FormSelect
                disabled
                name="unitTypeId"
                label={L("CONTRACT_CREATE_LOAI_CAN_HO")}
                options={unitTypes.map((item) => ({
                  id: item?.id,
                  label: item?.name,
                }))}
              />
            </Col>
            <Col span={6}>
              <FormSelect
                disabled
                name="CONTRACT_CREATE_KHU_VUC"
                label={L("CONTRACT_CREATE_KHU_VUC")}
                options={[]}
              />
            </Col>
            <Col span={6}>
              <FormSelect
                disabled
                name="projectId"
                label={L("CONTRACT_CREATE_DU_AN")}
                options={projects}
              />
            </Col>
            <Col span={6}>
              <FormSelect
                disabled
                name="towerId"
                label={L("CONTRACT_CREATE_THAP")}
                options={listTower}
              />
            </Col>
            <Col span={6}>
              <Row gutter={[4, 2]}>
                <Col span={24}>
                  <div className="d-flex">
                    {L("CONTRACT_CREATE_CAN_HO_TANG")}
                    <Checkbox />
                  </div>
                </Col>
                <Col span={12}>
                  <FormInput
                    disabled
                    name="CONTRACT_CREATE_CAN_HO_TANG"
                    label={undefined}
                  />
                </Col>
                <Col span={12}>
                  <FormInput
                    disabled
                    name="CONTRACT_CREATE_CAN_HO_TANG_THONG"
                    label={undefined}
                  />
                </Col>
              </Row>
            </Col>
            <Col span={6}>
              <FormInput
                disabled
                name="CONTRACT_CREATE_DIEN_TICH_XAY_DUNG"
                label={L("CONTRACT_CREATE_DIEN_TICH_XAY_DUNG")}
              />
            </Col>
            <Col span={6}>
              <FormInput
                disabled
                name="CONTRACT_CREATE_DIEN_TICH_SU_DUNG"
                label={L("CONTRACT_CREATE_DIEN_TICH_SU_DUNG")}
              />
            </Col>
            <Col span={6}>
              <FormInput
                disabled
                name="CONTRACT_CREATE_DIEN_TICH_LO"
                label={L("CONTRACT_CREATE_DIEN_TICH_LO")}
              />
            </Col>
            <Col span={6}>
              <FormInput
                disabled
                name="CONTRACT_CREATE_DIEN_TICH_SAN"
                label={L("CONTRACT_CREATE_DIEN_TICH_SAN")}
              />
            </Col>
            <Col span={6}>
              <FormSelect
                disabled
                name="CONTRACT_CREATE_TINH_TRANG_SU_HUU"
                label={L("CONTRACT_CREATE_TINH_TRANG_SU_HUU")}
                options={[]}
              />
            </Col>
            <Col span={6}>
              <FormSelect
                disabled
                name="CONTRACT_CREATE_TRANG_THAI_BAN"
                label={L("CONTRACT_CREATE_TRANG_THAI_BAN")}
                options={[]}
              />
            </Col>
            <Col span={6}>
              <FormSelect
                disabled
                name="CONTRACT_CREATE_TRANG_THAI_CHO_THUE"
                label={L("CONTRACT_CREATE_TRANG_THAI_CHO_THUE")}
                options={[]}
              />
            </Col>
            <Col span={6}>
              <FormSelect
                disabled
                name="CONTRACT_CREATE_TRANG_THAI_PHAP_LY"
                label={L("CONTRACT_CREATE_TRANG_THAI_PHAP_LY")}
                options={[]}
              />
            </Col>
            <Col span={6}>
              <FormInput
                disabled
                name="CONTRACT_CREATE_TRANG_THAI_THOI_HAN_SU_DUNG"
                label={L("CONTRACT_CREATE_TRANG_THAI_THOI_HAN_SU_DUNG")}
              />
            </Col>
            <Col span={18}></Col>
            <Col span={6}>
              <FormSelect
                disabled
                name="CONTRACT_CREATE_CAN_HO_HUONG"
                label={L("CONTRACT_CREATE_CAN_HO_HUONG")}
                options={[]}
              />
            </Col>
            <Col span={6}>
              <FormSelect
                disabled
                name="CONTRACT_CREATE_CAN_HO_HUONG_BEP"
                label={L("CONTRACT_CREATE_CAN_HO_HUONG_BEP")}
                options={[]}
              />
            </Col>
            <Col span={6}>
              <FormSelect
                disabled
                name="CONTRACT_CREATE_CAN_HO_SO_PHONG_NGU"
                label={L("CONTRACT_CREATE_CAN_HO_SO_PHONG_NGU")}
                options={[]}
              />
            </Col>
            <Col span={6}>
              <FormSelect
                disabled
                name="CONTRACT_CREATE_CAN_HO_SO_PHONG_VE_SINH"
                label={L("CONTRACT_CREATE_CAN_HO_SO_PHONG_VE_SINH")}
                options={[]}
              />
            </Col>
            <Col span={6}>
              <FormSelect
                disabled
                name="CONTRACT_CREATE_CO_NOI_PHOI_DO"
                label={L("CONTRACT_CREATE_CO_NOI_PHOI_DO")}
                options={[]}
              />
            </Col>
            <Col span={6}>
              <FormSelect
                disabled
                name="CONTRACT_CREATE_CAN_HO_BAN_CONG"
                label={L("CONTRACT_CREATE_CAN_HO_BAN_CONG")}
                options={[]}
              />
            </Col>
            <Col span={6}>
              <FormSelect
                disabled
                name="CONTRACT_CREATE_CAN_HO_LOAI_CAN"
                label={L("CONTRACT_CREATE_CAN_HO_LOAI_CAN")}
                options={[]}
              />
            </Col>
            <Col span={6}>
              <FormSelect
                disabled
                name="CONTRACT_CREATE_CAN_HO_LOAI_CAN_CON"
                label={L("CONTRACT_CREATE_CAN_HO_LOAI_CAN_CON")}
                options={[]}
              />
            </Col>
            <Col span={6}>
              <FormSelect
                disabled
                name="CONTRACT_CREATE_NOI_THAT_CAN_HO"
                label={L("CONTRACT_CREATE_NOI_THAT_CAN_HO")}
                options={[]}
              />
            </Col>
            <Col span={6}>
              <FormInput
                disabled
                name="CONTRACT_CREATE_CAN_HO_LINK_VIDEO"
                label={L("CONTRACT_CREATE_CAN_HO_LINK_VIDEO")}
              />
            </Col>
            <Col span={24}>
              <Form.Item
                name="CONTRACT_CREATE_CAN_HO_LINK_VIDEO"
                label={L("CONTRACT_CREATE_CANH_QUAN")}
              >
                <div className="d-flex">
                  {[
                    { id: 1, label: "Hình ảnh" },
                    { id: 2, label: "Video" },
                  ].map((item) => (
                    <div
                      key={item.id}
                      style={{
                        backgroundColor: "#FFF5D6",
                        borderRadius: 6,
                        color: "#AC9D64",
                        padding: "2px 8px",
                        marginRight: 8,
                      }}
                    >
                      {item.label}
                    </div>
                  ))}
                </div>
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                name="CONTRACT_CREATE_CAN_HO_LINK_VIDEO"
                label={L("CONTRACT_CREATE_TIEN_ICH_KEM_THEO")}
              >
                <div className="d-flex">
                  {[
                    { id: 1, label: "Hình ảnh" },
                    { id: 2, label: "Video" },
                  ].map((item) => (
                    <div
                      key={item.id}
                      style={{
                        backgroundColor: "#FFF5D6",
                        borderRadius: 6,
                        color: "#AC9D64",
                        padding: "2px 8px",
                        marginRight: 8,
                      }}
                    >
                      {item.label}
                    </div>
                  ))}
                </div>
              </Form.Item>
            </Col>
          </>
        )}

        <Col span={24} style={{ textAlign: "center" }}>
          <Button type="link" onClick={() => toggleViewMore()}>
            <span className="text-link">
              {viewMore
                ? L("BOOKING_DETAIL_HIDDEN")
                : L("BOOKING_DETAIL_VIEWMORE")}
            </span>
          </Button>
        </Col>
      </Row>
    )
  })
)

export default withRouter(FormAgency)
