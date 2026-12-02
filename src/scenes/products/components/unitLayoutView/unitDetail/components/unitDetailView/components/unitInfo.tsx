import { L } from "@lib/abpUtility"
import { getOptionsFromEnum, LegalStatusEnum, OwnerShipStatus } from "@lib/enum"
import { formatNumber, StatusTag } from "@lib/helper"
import { Card, Checkbox, Col, Row } from "antd"
const legalStatusOptions = getOptionsFromEnum(LegalStatusEnum, "LEGAL_STATUS")
const ownerShipOptions = getOptionsFromEnum(OwnerShipStatus, "OWNER_STATUS")
const UnitInfo = ({ detailData }) => {
  return (
    <div style={{ overflowY: "scroll" }} className="flex h-100 column gap-4">
      <Card>
        <Row gutter={[8, 12]}>
          <Col span={24} className="d-flex flex-column">
            <span className="text-size-16 mb-1">
              {L("UNIT_DETAIL_SUMMARY_INFORMATION")}
            </span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_ID")}
            </span>
            <span>{detailData?.id ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_TOWN_SHIP")}
            </span>
            <span>{detailData?.project?.township?.name ?? "-"}</span>
          </Col>

          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_PROJECT")}
            </span>
            <span>{detailData?.project?.projectName ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_TOWER")}
            </span>
            <span>{detailData?.tower?.name ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_FLOOR")}
            </span>
            <span>
              {detailData?.unitFloor?.map((i) => i.floorName)?.join(", ") ??
                "-"}
            </span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_PRODUCT_TYPE")}
            </span>
            <span>{detailData?.productType?.name ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_UNIT_CODE")}
            </span>
            <span>{detailData?.fullUnitCode ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_UNIT_NAME")}
            </span>
            <span>{detailData?.unitName ?? "-"}</span>
          </Col>

          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_PRICE")}
            </span>
            <span>{formatNumber(detailData?.price) ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_PRICE_THUE_VAT")}
            </span>
            <span>{formatNumber(detailData?.thueVAT) ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_LAND_USE_FEE")}
            </span>
            <span>{formatNumber(detailData?.landUseFee) ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_OWNER_SHIP_STATUS")}
            </span>
            <span>
              {ownerShipOptions.find(
                (i) => i.id === detailData?.ownerShipStatus
              )?.label ?? "-"}
            </span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_LEGAL_STATUS")}
            </span>
            <span>
              {legalStatusOptions.find((i) => i.id === detailData?.legalStatus)
                ?.label ?? "-"}
            </span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <Checkbox checked={detailData?.isUsing}>
              {L("UNIT_DETAIL_USED")}
            </Checkbox>
          </Col>

          <Col span={12} className="d-flex flex-column">
            <Checkbox checked={detailData?.eligibleForPinkBook}>
              {L("UNIT_DETAIL_ELIGIBLE_FOR_PINKBOOK")}
            </Checkbox>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <Checkbox checked={detailData?.hasLicense}>
              {L("UNIT_DETAIL_ELIGIBLE_FOR_HAS_LICENSE")}
            </Checkbox>
          </Col>
        </Row>
      </Card>

      <Card>
        <Row gutter={[8, 16]}>
          <Col span={24} className="d-flex flex-column">
            <span className="text-size-16 mb-1">
              {L("UNIT_DETAIL_TITLE_PARAMETER")}
            </span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_UNIT_TYPE")}
            </span>
            <span>{detailData?.unitType?.name ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_UNIT_SUB_TYPE")}
            </span>
            <span>{detailData?.subUnitType?.name ?? "-"}</span>
          </Col>

          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_BEDROOM")}
            </span>
            <span>{detailData?.bedRoom ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_BATHROOM")}
            </span>
            <span>{detailData?.bathRoom ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_WALL_AREA")}
            </span>
            <span>{formatNumber(detailData?.grossFloorArea) ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_CONSTRUCTION_AREA")}
            </span>
            <span>{formatNumber(detailData?.constructionSize) ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_NET_AREA")}
            </span>
            <span>{formatNumber(detailData?.usableSize) ?? "-"}</span>
          </Col>

          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_DTKV")}
            </span>
            <span>{formatNumber(detailData?.dienTichKV) ?? "-"}</span>
          </Col>

          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_FLOOR_AREA")}
            </span>
            <span>{detailData?.totalFloorArea ?? "-"}</span>
          </Col>

          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_VIEW")}
            </span>
            <span>{detailData?.view?.name ?? "-"}</span>
          </Col>

          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_KITCHEN_VIEW")}
            </span>
            <span>{detailData?.kitchenView?.name ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_BALCONY")}
            </span>
            <span>{detailData?.hasBalconyArea ? L("_YES") : L("_NO")}</span>
          </Col>

          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_LAUNDRY_AREA")}
            </span>
            <span>{detailData?.hasLaundryArea ? L("_YES") : L("_NO")}</span>
          </Col>
          <Col span={24} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("UNIT_DETAIL_UNIT_FACILITY")}
            </span>
            <span className="flex wrap gap-2">
              {detailData?.unitFacilities?.map((i, index) => {
                return (
                  <div key={index}>
                    <StatusTag value={i?.name} />
                  </div>
                )
              }) ?? "-"}
            </span>
          </Col>
        </Row>
      </Card>
    </div>
  )
}

export default UnitInfo
