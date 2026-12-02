import http from "@services/httpService"

class ReportService {
  public async getReport(params: any): Promise<any> {
    const res = await http.get("api/services/app/BookingReport/GetReport", {
      params,
    })
    let { result } = res.data

    return result
  }
}

export default new ReportService()
