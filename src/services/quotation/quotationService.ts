import http from "@services/httpService"

class QuotationService {
  /**
   * POST /api/services/app/Quotation/CalculatePromotions
   * Body: BookingCalculateQuotationRequestDto
   * Returns: BookingQuotationDto
   */
  public async calculatePromotions(body: any): Promise<any> {
    const res = await http.post(
      "api/services/app/Quotation/CalculatePromotions",
      body
    )
    return res.data.result
  }

  /**
   * GET /api/services/app/Quotation/GetPaymentCases
   * Params: BookingId, BookingDate, PaymentCaseId, IsRound, CodeSAP, MsgGuid
   * Returns: BookingPaymentCasesDto[]
   */
  public async getPaymentCases(body: any): Promise<any[]> {
    const res = await http.post(
      "api/services/app/Quotation/PaymentCases",
      body
    )
    return res.data.result
  }

  /**
   * POST /api/services/app/Quotation/CalculateSchedules
   * Body: BookingCalculateScheduleRequestDto
   * Returns: BookingSchedulesDto
   */
  public async calculateSchedules(body: any): Promise<any> {
    const res = await http.post(
      "api/services/app/Quotation/CalculateSchedules",
      body
    )
    return res.data.result
  }

  /**
   * GET /api/services/app/Quotation/GetBankSupports
   * Params: CodeSAP, BookingDate, MsgGuid
   * Returns: BankSupportsDto[]
   */
  public async getBankSupports(body: any): Promise<any[]> {

    const res = await http.post(
      "api/services/app/Quotation/BankSupports",
      body
    )
    return res.data.result
  }
}

export default new QuotationService()
