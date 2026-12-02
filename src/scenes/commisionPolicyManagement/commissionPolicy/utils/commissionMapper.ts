import dayjs from "dayjs"
import {
  SDJCRMApplicationCommissionCommissionCreateDto,
  SDJCRMApplicationCommissionCommissionResponseDto,
  SDJCRMApplicationCommissionCommissionUpdateDto,
} from "src/api/model"

export const mapDetailToCreateModel = (
  detailData:
    | SDJCRMApplicationCommissionCommissionResponseDto
    | null
    | undefined
): any => {
  if (!detailData) {
    return null
  }

  return {
    maChuongTrinh: detailData.maChuongTrinh || null,
    tenChuongTrinh: detailData.tenChuongTrinh || null,
    maLoaiHoaHong: detailData.maLoaiHoaHong || null,
    maDA: detailData.maDA || null,
    maLoaiGia: detailData.maLoaiGia || null,
    maLoaiChiTieu: detailData.maLoaiChiTieu || null,
    maLoaiPTTT: detailData.maLoaiPTTT || null,
    soThongBao: detailData.soThongBao || null,
    maLoaiNgay: detailData.maLoaiNgay || null,
    tuNgay: detailData.tuNgay ? dayjs(detailData.tuNgay) : null,
    denNgay: detailData.denNgay ? dayjs(detailData.denNgay) : null,
    soSuat: detailData.soSuat || null,
    maLoaiNgay2: detailData.maLoaiNgay2 || null,
    tuNgay2: detailData.tuNgay2 ? dayjs(detailData.tuNgay2) : null,
    denNgay2: detailData.denNgay2 ? dayjs(detailData.denNgay2) : null,
    isAutoApprove: detailData.isAutoApprove || false,
    maThuocTinhs: null,
    tenThuocTinhs: detailData.tenThuocTinhs || null,
    isDieuKienTT: detailData.isDieuKienTT || null,
    maLoaiDieuKien: detailData.maLoaiDieuKien || null,
    giaTriDieuKien: detailData.giaTriDieuKien || null,
    tyLeDieuKien: detailData.tyLeDieuKien || null,
    dienGiai: detailData.dienGiai || null,
    dsKhu: detailData.dsKhu || null,
    dsCan: detailData.dsCan || null,
    dsSan: detailData.dsSan || null,
    budgetCommissionId: detailData.budgetCommissionId || null,
    budgetCommissionName: detailData.budgetCommissionName || null,
    commissionDetails:
      detailData.commissionDetails?.map((detail) => ({
        muc: detail.muc || 0,
        target: detail.target || null,
        targetTo: detail.targetTo || null,
        targetValueFrom: detail.targetValueFrom || null,
        targetValueTo: detail.targetValueTo || null,
        tyLeHH: detail.tyLeHH || null,
        tienMat: detail.tienMat || null,
      })) || null,
    lichThanhToans:
      detailData.lichThanhToans?.map((schedule) => ({
        dotTT: schedule.dotTT || null,
        tyLeTT: schedule.tyLeTT || null,
        maLoaiDieuKien: schedule.maLoaiDieuKien || null,
        giaTriDotTT: schedule.giaTriDotTT || null,
        tyLeDotTT: schedule.tyLeDotTT || null,
        giaTriLoaiNgay: schedule.giaTriLoaiNgay || null,
        dienGiai: schedule.dienGiai || null,
      })) || null,
  }
}

export const mapCreateToUpdateModel = (
  createData: SDJCRMApplicationCommissionCommissionCreateDto | any,
  id: number,
  overrides?: Partial<SDJCRMApplicationCommissionCommissionUpdateDto>
): SDJCRMApplicationCommissionCommissionUpdateDto => {
  const normalizeDate = (d: any): string | null => {
    if (!d) return null
    if (typeof d === "string") return d
    if (dayjs.isDayjs(d)) return d.toISOString()
    return null
  }

  return {
    id,
    maLoaiHoaHong: createData.maLoaiHoaHong ?? null,
    tenChuongTrinh: createData.tenChuongTrinh ?? null,
    maDA: createData.maDA ?? null,
    maLoaiGia: createData.maLoaiGia ?? null,
    maLoaiNgay: createData.maLoaiNgay ?? null,
    tyLe: createData.tyLe ?? null,
    tienMat: createData.tienMat ?? null,
    tuNgay: normalizeDate(createData.tuNgay),
    denNgay: normalizeDate(createData.denNgay),
    dienGiai: createData.dienGiai ?? null,
    soSuat: createData.soSuat ?? null,
    maLoaiNgay2: createData.maLoaiNgay2 ?? null,
    tuNgay2: normalizeDate(createData.tuNgay2),
    denNgay2: normalizeDate(createData.denNgay2),
    isAutoApprove: createData.isAutoApprove ?? null,
    maChuongTrinh: createData.maChuongTrinh ?? null,
    soThongBao: createData.soThongBao ?? null,
    maLoaiChiTieu: createData.maLoaiChiTieu ?? null,
    maLoaiPTTT: createData.maLoaiPTTT ?? null,
    maThuocTinhs: createData.maThuocTinhs ?? null,
    tenThuocTinhs: createData.tenThuocTinhs ?? null,
    maLoaiDieuKien: createData.maLoaiDieuKien ?? null,
    giaTriDieuKien: createData.giaTriDieuKien ?? null,
    tyLeDieuKien: createData.tyLeDieuKien ?? null,
    isDieuKienTT: createData.isDieuKienTT ?? null,
    dsKhu: createData.dsKhu ?? null,
    dsCan: createData.dsCan ?? null,
    dsSan: createData.dsSan ?? null,
    commissionDetails: createData.commissionDetails ?? null,
    lichThanhToans: createData.lichThanhToans ?? null,
    budgetCommissionId: createData.budgetCommissionId ?? null,
    ...overrides,
  }
}
