import { L } from "@lib/abpUtility"
import { getOptionsFromEnum, ProjectTypeEnum } from "@lib/enum"
import { formatNumber, StatusTag } from "@lib/helper"
import { Card, Col, Row } from "antd"
const projectTypes = getOptionsFromEnum(ProjectTypeEnum, "PROJECT_TYPE")

const ProjectInfo = ({ detailData }) => {
  return (
    <div style={{ overflowY: "scroll" }} className="flex h-100 column gap-4">
      <Card>
        <Row gutter={[8, 16]}>
          <Col span={24} className="d-flex flex-column">
            <span className="text-size-16 mb-1">
              {L("PROJECT_DETAIL_SUMMARY_INFORMATION")}
            </span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("PROJECT_DETAIL_ID")}
            </span>
            <span>{detailData?.id ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("PROJECT_DETAIL_TOWN_SHIP")}
            </span>
            <span>{detailData?.township?.name ?? "-"}</span>
          </Col>

          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("PROJECT_DETAIL_TYPE")}
            </span>
            <span>
              {projectTypes?.find((i) => i.value === detailData?.type)?.label ??
                "-"}
            </span>
          </Col>
          <Col span={12} className="d-flex flex-column"></Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("PROJECT_DETAIL_CODE")}
            </span>
            <span>{detailData?.projectCode ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("PROJECT_DETAIL_SORT_NAME")}
            </span>
            <span>{detailData?.shortName ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("PROJECT_DETAIL_NAME")}
            </span>
            <span>{detailData?.projectName ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("PROJECT_DETAIL_NAME_EN")}
            </span>
            <span>{detailData?.projectNameEn ?? "-"}</span>
          </Col>

          <Col span={24} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("PROJECT_DETAIL_DESCRIPTION")}
            </span>
            <span>{detailData?.description ?? "-"}</span>
          </Col>
          <Col span={24} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("PROJECT_DETAIL_UNIT_TYPES")}
            </span>
            <span className="flex wrap gap-2">
              {detailData?.projectPropertyTypes?.map((i, index) => {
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

      <Card>
        <Row gutter={[8, 16]}>
          <Col span={24} className="d-flex flex-column">
            <span className="text-size-16 mb-1">
              {L("PROJECT_DETAIL_MORE_INFORMATION")}
            </span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("PROJECT_DETAIL_HOTLINE")}
            </span>
            <span>{detailData?.hotline ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("PROJECT_DETAIL_CUSTOMER_SERVICE")}
            </span>
            <span>{detailData?.customerService ?? "-"}</span>
          </Col>

          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("PROJECT_DETAIL_FIRST_EMAIL")}
            </span>
            <span>{detailData?.firstEmailAddress ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("PROJECT_DETAIL_SECOND_EMAIL")}
            </span>
            <span>{detailData?.secondEmailAddress ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("PROJECT_DETAIL_PUBLISH_YEAR")}
            </span>
            <span>{detailData?.publishYear ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("PROJECT_DETAIL_EXPECTED_COMPLETION_DATE")}
            </span>
            <span>{detailData?.expectedCompletionDate ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("PROJECT_DETAIL_TOTAL_AREA")}
            </span>
            <span>{formatNumber(detailData?.totalArea) ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("PROJECT_DETAIL_TOTAL_UNITS")}
            </span>
            <span>{formatNumber(detailData?.totalUnits) ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("PROJECT_DETAIL_ADDRESS_VI")}
            </span>
            <span>{detailData?.addressVi ?? "-"}</span>
          </Col>
          <Col span={12} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("PROJECT_DETAIL_ADDRESS_EN")}
            </span>
            <span>{detailData?.addressEn ?? "-"}</span>
          </Col>

          <Col span={24} className="d-flex flex-column">
            <span className="text-muted text-size-16 mb-1">
              {L("PROJECT_DETAIL_PROJECT_FACILITY")}
            </span>
            <span className="flex wrap gap-2">
              {detailData?.projectFacilities?.map((i, index) => {
                return (
                  <div key={index}>
                    {" "}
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

export default ProjectInfo
