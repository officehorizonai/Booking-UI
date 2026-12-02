# Booking Calculation FE Integration

Tài liệu này chốt contract mới cho FE khi tích hợp lưu snapshot kết quả tính khuyến mãi và tiến độ thanh toán khi tạo/cập nhật booking.

 
## Create Booking

```http
POST /api/services/app/Booking/Create?culture=vi
```

FE vẫn gửi payload booking cũ, bổ sung thêm 3 field:

```json
{
  "bookingBudgetPromotions": [],
  "promotionCalculation": {},
  "paymentScheduleCalculation": {}
}
```

### bookingBudgetPromotions

Dùng để lưu CTKM budget đã chọn và làm đầu vào reserve/release budget.

```json
"bookingBudgetPromotions": [
  {
    "budgetPromotionProgramId": "024efed2-78ae-433c-8752-3dceef781f6f",
    "amount": 176367641.68,
    "voucherCode": null
  }
]
```

Field:

- `budgetPromotionProgramId`: `Guid`, id CTKM từ `Budget.PromotionPrograms`.
- `amount`: `decimal`, số tiền CTKM thực tế dùng để reserve budget.
- `voucherCode`: `string | null`, mã voucher nếu CTKM có voucher.

### promotionCalculation

Dùng để lưu snapshot tổng từ API:

```http
POST /api/services/app/Quotation/CalculatePromotions?culture=vi
```

FE lấy phần `result` của `CalculatePromotions`, bỏ `promotions[]`, rồi gửi vào `promotionCalculation`.

```json
"promotionCalculation": {
  "promotionOptionId": 2,
  "totalPromotion": 435628074.94,
  "totalPromotionCash": 0,
  "totalPromotionDiscountRate": 435628074.94,
  "totalValueAfterPromotion": 8559121650.74,
  "totalValueContract": 9543421000,
  "maintainaceFeeRate": 1.5,
  "maintainaceFee": 128387000,
  "totalPriceSale": 8818382084,
  "priceComercial": 35139716,
  "totalPriceComercial": 5042549279.74
}
```

Field:

- `promotionOptionId`: `int`, 1 = cộng dồn, 2 = lũy tiến.
- Các field còn lại là snapshot tổng tiền từ `CalculatePromotions`.
- Không gửi `rawJson`.

### paymentScheduleCalculation

Dùng để lưu snapshot tổng và danh sách dòng tiến độ thanh toán từ API:

```http
POST /api/services/app/Quotation/CalculateSchedules?culture=vi
```

FE lấy phần `result` của `CalculateSchedules` gửi vào `paymentScheduleCalculation`.

```json
"paymentScheduleCalculation": {
  "paymentCaseId": 4478,
  "isRound": true,
  "paymentCategoryId": 4478,
  "promotionOther": 0,
  "totalPromotion": 435628074.94,
  "totalPromotionCash": 0,
  "totalPromotionDiscountRate": 435628074.94,
  "totalValueAfterPromotion": 8559121650.74,
  "totalValueContract": 9543421000,
  "maintainaceFeeRate": 1.5,
  "maintainaceFee": 128387000,
  "totalPriceSale": 8818382084,
  "priceComercial": 35139716,
  "totalPriceComercial": 5042549279.74,
  "schedules": [
    {
      "id": 1,
      "phase": 1,
      "days": null,
      "paymentOptionId": null,
      "paymentOptionName": null,
      "paymentRate": 10,
      "paymentMethodId": null,
      "paymentMethodName": null,
      "vatRate": null,
      "paymentDate": "2026-07-20T17:00:00Z",
      "description": "Đợt 1",
      "paymentCaseId": 4478,
      "amount": 954342100,
      "totalAmount": 954342100,
      "amountVAT": 0,
      "maintenanceFee": 0,
      "maintenanceRate": null,
      "paymentCategoryId": 4478,
      "paymentCategoryName": null
    }
  ]
}
```

Field:

- `paymentCaseId`: `int`, id trường hợp thanh toán.
- `isRound`: `bool`, trạng thái làm tròn.
- `paymentCategoryId`: `int | null`.
- `promotionOther`: `decimal | null`.
- `schedules`: danh sách dòng tiến độ thanh toán.
- `schedules[].id`: id dòng schedule từ API `CalculateSchedules`; BE lưu vào `ExternalScheduleId`.
- Không gửi `rawJson`.

## Update Booking

```http
PUT /api/services/app/Booking/Update?culture=vi
```

Nếu môi trường route không nhận `PUT`, dùng:

```http
POST /api/services/app/Booking/Update?culture=vi
```

Body update thêm cùng 3 field như create:

```json
{
  "id": 123,
  "hasBankCover": false,
  "salesPolicyId": null,
  "paymentScheduleId": null,
  "depositAmountForBooking": 0,
  "agencyMasterId": 28,
  "staffId": 33004,
  "customers": null,
  "description": "update calculation",
  "loanProgramIds": [],
  "promotionProgramIds": [],
  "bookingBudgetPromotions": [],
  "promotionCalculation": {},
  "paymentScheduleCalculation": {}
}
```

Behavior:

- Nếu gửi `promotionCalculation`: BE replace snapshot promotion calculation cũ.
- Nếu không gửi `promotionCalculation`: BE giữ nguyên snapshot cũ.
- Nếu gửi `paymentScheduleCalculation`: BE replace header và toàn bộ `schedules[]` cũ.
- Nếu không gửi `paymentScheduleCalculation`: BE giữ nguyên snapshot cũ.
- Nếu gửi `bookingBudgetPromotions`: BE replace danh sách CTKM budget của booking.

## Get Booking

```http
GET /api/services/app/Booking/Get?Id={bookingId}&culture=vi
```

Response mong muốn có các field:

```json
{
  "result": {
    "budgetPromotionPrograms": [
      {
        "id": 1,
        "budgetPromotionProgramId": "024efed2-78ae-433c-8752-3dceef781f6f",
        "amount": 176367641.68,
        "programName": "Khuyến mãi AKARI 2%",
        "promotionTypeId": 6,
        "promotionTypeName": "Loyalty",
        "giftName": "LA11-T202 - 2%",
        "discountRate": 2,
        "cashAmount": 176367641.68,
        "voucherCode": null
      }
    ],
    "promotionCalculation": {
      "promotionOptionId": 2,
      "totalPromotion": 435628074.94,
      "totalValueAfterPromotion": 8559121650.74
    },
    "paymentScheduleCalculation": {
      "paymentCaseId": 4478,
      "paymentCategoryId": 4478,
      "schedules": [
        {
          "id": 1,
          "phase": 1,
          "paymentRate": 10,
          "amount": 954342100,
          "totalAmount": 954342100
        }
      ]
    }
  }
}
```

## Lưu Ý

- `bookingBudgetPromotions.amount` là số dùng cho reserve/release budget.
- `promotionCalculation` và `paymentScheduleCalculation` chỉ là snapshot để hiển thị/đối chiếu, không tham gia trừ budget.
- FE không cần gửi nguyên object `promotions[]` vào `promotionCalculation`; danh sách CTKM đã được lưu qua `bookingBudgetPromotions`.
- `rawJson` đã bỏ khỏi contract, FE không gửi field này.
