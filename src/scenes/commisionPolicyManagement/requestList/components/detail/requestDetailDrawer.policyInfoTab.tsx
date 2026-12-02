import { OptionModel } from "@models/global"
import RatedCommission from "@scenes/commisionPolicyManagement/commissionPolicy/createForm/ratedCommission"
import ScheduleCommission from "@scenes/commisionPolicyManagement/commissionPolicy/createForm/scheduleCommission"
import PolicyInfoTab from "@scenes/commisionPolicyManagement/commissionPolicy/detailView/PolicyInfoTab"
import { Spin } from "antd"
import React from "react"
import {
  useGetApiServicesAppCommissionGetCommissionById,
  useGetApiServicesAppCommissionGetLoaiHoaHongAll,
  useGetApiServicesAppCommissionGetPhuongThucTinhToanAll,
} from "src/api/commission/commission"
import { SDJCRMApplicationCommissionCommissionRequestDto } from "src/api/model"

type Props = {
  renderField: (label: string, value: any) => React.ReactElement
  requestData: SDJCRMApplicationCommissionCommissionRequestDto
}

const RequestDetailPolicyInfoTab: React.FC<Props> = ({
  renderField,
  requestData,
}) => {
  const { data: policyDataQueryResult, isLoading: isLoadingPolicy } =
    useGetApiServicesAppCommissionGetCommissionById(
      { Id: requestData?.commissionId! },
      {
        query: {
          enabled: !!requestData?.commissionId,
        },
      }
    )

  const { data: phuongThucTinhData, isLoading: isLoadingPhuongThucTinh } =
    useGetApiServicesAppCommissionGetPhuongThucTinhToanAll({
      query: {
        enabled:
          !!requestData &&
          !!policyDataQueryResult?.result &&
          !policyDataQueryResult?.result.tenPTTT,
        select: (data) => {
          return {
            ...data,
            result: data?.result?.map((item) => ({
              value: item.id,
              label: item.tenPTTT,
            })) as OptionModel[],
          }
        },
      },
    })

  const { data: hoahongData, isLoading: isLoadingHoaHong } =
    useGetApiServicesAppCommissionGetLoaiHoaHongAll({
      query: {
        enabled:
          !!requestData &&
          !!policyDataQueryResult?.result &&
          !policyDataQueryResult?.result.loaiHoaHong,
        select: (data) => {
          return {
            ...data,
            result: data?.result?.map((item) => ({
              value: item.id,
              label: item.loaiHoaHong,
            })) as OptionModel[],
          }
        },
      },
    })

  const policyData = policyDataQueryResult ? policyDataQueryResult.result : {}

  if (isLoadingPolicy || isLoadingHoaHong || isLoadingPhuongThucTinh) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          justifyContent: "center",
          alignItems: "center",
          display: "flex",
        }}
      >
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div>
      <PolicyInfoTab
        detailData={policyData}
        hoahongData={hoahongData}
        phuongThucTinhData={phuongThucTinhData}
        renderField={renderField}
        isShowApplicationSection={false}
      />
      <RatedCommission
        maLoaiChiTieu={policyData.maLoaiChiTieu || undefined}
        data={policyData.commissionDetails || []}
        isEdit={false}
      />

      <div className="mt-2">
        <ScheduleCommission
          data={policyData.lichThanhToans || []}
          isEdit={false}
        />
      </div>
    </div>
  )
}

export default RequestDetailPolicyInfoTab
