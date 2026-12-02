Budget Management - UI Mockup
Tài liệu hướng dẫn Frontend
Phiên bản: 2.0 (Dynamic Budget Types)
Ngày tạo: 05/05/2026
Cập nhật: 15/06/2026
Mục đích: Mô tả chi tiết các màn hình cần xây dựng
Thay đổi chính v2.0: Chuyển từ hardcode 3 loại quỹ (DMA/Topup/CF) sang hệ thống quỹ
động (Dynamic Budget Types) cho mỗi Township
Mục lục
1. Tổng quan hệ thống
2. Cấu trúc phân cấp dữ liệu
3. Màn hình 1: Quản lý Ngân sách Township
4. Màn hình 2: Quản lý Phase
5. Màn hình 3: Điều chỉnh ngân sách (Cấp NS cho Phase)
6. Màn hình 3.5: Quản lý loại quỹ (BudgetTypeDefinition)
7. Màn hình 4: Phân bổ ngân sách (Allocation)
8. Màn hình 5: Dashboard số dư ngân sách
9. Màn hình 6: Chương trình Khuyến mãi (CТКМ)
10. Màn hình 7: Chính sách Hoa hồng (HHĐL)
11. Enums và trạng thái
12. API Endpoints tổng hợp
1. Tổng quan hệ thống
Hệ thống Budget Management quản lý ngân sách cho các Khu đô thị (Township). Ngân sách
được phân bổ theo cấu trúc phân cấp từ Township xuống Phase, Budget, rồi chia vào 2 hạng
mục: CTKM (Khuyến mãi) và HHĐL (Hoa hồng đại lý).
Từ v2.0: Mỗi Township tự định nghĩa danh sách loại quỹ riêng (Dynamic Budget Types) thay
vì hardcode 3 quỹ DMA/Topup/CF. Danh sách quỹ có thể mở rộng không giới hạn, kích
hoạt/vô hiệu hóa linh hoạt, và tương thích ngược với dữ liệu cũ.
Township Budget → Phase → Budget (Dynamic Types: DMA/Topup/CF/FS/...) → Category (СТКМ/ННЕ
↑
BudgetTypeDefinition (cấu hình loại quỹ per Township)
2. Cấu trúc phân cấp dữ liệu
Township (Khu đô thị)
Project (Dự án)
Tower (Tòa nhà / Phân khu(
Unit (Căn hộ / Sản phẩm)
TownshipBudget (Ngân sách tổng)
BudgetTypeDefinition (Định nghĩa loại quỹ) [Active / Inactive]
Code, DisplayName, Sortorder, IsActive
Phase (Giai đoạn) [Active → Locked]
L
PhaseMapping (Unit + Phase)
Budget (Quỹ: Dynamic Types theo BudgetTypeDefinition)
BudgetCategoryAllocation (CTKM % / HHĐL %)
PromotionProgram (Chương trình KM) [Draft → Active → Closed]
PromotionWBS (Mã ngân sách KM)
CommissionPolicy (Chính sách HH) [Draft → Active → Closed]
BudgetCommissionWBS (Mã ngân sách HH)
BudgetAdjustmentRequest (Yêu cầu điều chỉnh) [Pending → Confirmed/Rejected]
3. Màn hình 1: Quản lý Ngân sách Township
3.1 Mục đích
Thiết lập và xem ngân sách tổng cho mỗi Khu đô thị (Township).
3.2 API Endpoints
Method Endpoint Mô tả
POST /api/township-budgets Thiết lập ngân sách tổng
GET /api/township-budgets/{townshipId} Lấy thông tin ngân sách
3.3 Wireframe - Form thiết lập ngân sách
THIẾT LẬP NGÂN SÁCH TOWNSHIP
Township: [Dropdown chọn Township [
Ngân sách tổng: [ VNĐ
(Bắt buộc, > 0)
Ngày hiệu lực: [ dd/MM/yyyy]
Ngày hết hạn: [ dd/MM/yyyy]
(Phải sau ngày hiệu lực)
[Hủy] [Lưu ngân sách]
3.4 Wireframe - Hiển thị thông tin ngân sách
THÔNG TIN NGÂN SÁCH - [Tên Township]
Ngân sách Hiệu lực Trạng thái
50,000,000,000 01/01/2026 Còn hạn
VNĐ → 31/12/2026
[Chỉnh sửa ngân sách]
3.5 Data Model
Input (CreateTownshipBudgetDto):
}
"townshipId": 1,
"totalBudget": 50000000000,
"effectiveDate": "2026-01-01T00:00:00",
"expiryDate": "2026-12-31T23:59:59",
"description": "Ngân sách năm 2026"
Output (TownshipBudgetDto):
{
}
"id": "guid",
"townshipId": 1,
"totalBudget": 50000000000,
"effectiveDate": "2026-01-01T00:00:00",
"expiryDate": "2026-12-31T23:59:59",
"isExpired": false
3.6 Validation Rules
totalBudget >0
expiryDate > effectiveDate
• Hiển thị badge "Hết hạn" nếu isExpired = true
4. Màn hình 2: Quản lý Phase
4.1 Mục đích
Tạo Phase (auto Active, PhaseBudget = 0) và mapping Unit vào Phase. Nhiều Phase Active
đồng thời. Có 2 loại: Sales và Technical.
4.2 API Endpoints
Method Endpoint Mô tả
POST /api/phases Tạo Phase mới (auto
Active)
PUT /api/phases/{id}/lock Khóa Phase thủ công
GET /api/phases?townshipId={id} Danh sách Phase
GET /api/phases/active?townshipId={id{ Danh sách Phase Active
GET /api/phases/by-Unit?UnitId={id}&townshipId=
{id} Tìm Phase theo Unit
4.3 Wireframe - Danh sách Phase
QUẢN LÝ PHASE - [Tên Township] [+ Tạo Phase]
Phase 1 - Giai đoạn mở bán Q1/2026
Ngân sách: 20,000,000,000 VNĐ
Trạng thái: Active [Khóa]
Units mapped: 150
Phase 2 - Giai đoạn mở bán Q2/2026
Ngân sách: 15,000,000,000 VNĐ
Trạng thái: Active
Units mapped: 80
Phase 3 - Phase KT xử lý tồn (Technical)
Ngân sách: 2,000,000,000 VNĐ
Trạng thái: Active
Units mapped: 20
Phase 0 - Giai đoạn cũ
Ngân sách: 10,000,000,000 VNĐ
Trạng thái: Locked
Units mapped: 200
4.4 Wireframe - Form tạo Phase
TẠO PHASE MỚI
[Khóa]
[ Khóa]
Township: [Dropdown ] (readonly nếu đã chọn context)
Tên Phase:
(Bắt buộc)
Loại Phase: (•) Sales (bán hàng)
() Technical (kỹ thuật)
i Phase được tạo ở trạng thái Active, ngân sách = 0.
Cấp ngân sách sau qua Yêu cầu điều chỉnh ngân sách.
- MAPPING Unit
Tower Unit Hành động
[Dropdown ▼] | [Dropdown ▼] [ Xóa]
Tòa A ☐ Căn A-1201
[Dropdown ]
Tòa B
[Dropdown ] [Xóa]
Căn B-0503
[+ Thêm Unit]
[Hủy] [Tạo Phase]
4.5 Data Model
Input (CreatePhaseDto):
{
}
"townshipId": 1,
"phaseName": "Giai đoạn mở bán Q1/2026",
"phaseType": "Sales",
"description": "Phase mở bán đợt 1 năm 2026",
"unitMappings": ]
{ "unitId": 10001, "towerId": 1 },
{ "unitId": 10002, "towerId": 2 }
Output (PhaseDto):
{
}
"id": "guid",
"townshipId": 1,
"phaseName": "Giai đoạn mở bán Q1/2026",
"phaseType": "Sales",
"status": "Active"
4.6 Trạng thái Phase (PhaseStatus)
Giá trị Hiển thị Màu Mô tả
Active Active Green Đang hoạt động (nhiều Phase Active đồng thời)
Locked Locked Red Đa khoa, khong the thay dоп
4.7 Business Rules
• Nhiều Phase có thể Active đồng thời per Township (các phase cũ vẫn còn hàng bán)
Phase được tạo ra đã Active, không cần kích hoạt riêng
Phase chỉ chuyển Locked khi user chủ động khóa (hết hàng, hết thời hạn)
Một Unit chỉ thuộc tối đa 1 Phase Sales trong cùng Township
1 Unit có thể thuộc nhiều Phase Technical
Phase Locked không cho phép giao dịch mới hoặc chỉnh sửa
4.8 UX Flow
• Sau khi tạo Phase thành công → tự động chuyển sang màn hình Điều chỉnh ngân sách
Phase (Màn hình 5) để cấp ngân sách cho Phase vừa tạo
Phase mới tạo có PhaseBudget = 0, cần cấp ngân sách trước khi sử dụng
5. Màn hình 3: Điều chỉnh ngân sách (Cấp NS cho Phase)
5.1 Mục đích
Tạo yêu cầu cấp ngân sách cho Phase mới tạo, hoặc điều chỉnh ngân sách Township/Phase.
Phê duyệt/từ chối yêu cầu.
5.2 API Endpoints
Method Endpoint Mô tả
POST /api/budget-adjustments/township Yêu cầu điều chỉnh Township
POST /api/budget-adjustments/phase Yêu cầu điều chỉnh Phase
PUT /api/budget-adjustments/{id}/approve Phê duyệt
PUT /api/budget-adjustments/{id}/reject Từ chối
5.3 Wireframe - Form yêu cầu điều chỉnh Township
YÊU CẦU ĐIỀU CHỈNH NGÂN SÁCH TOWNSHIP
Township: [Dropdown ]
Ngân sách hiện tại: 50,000,000,000 VNĐ (readonly)
Ngân sách mới: VNĐ
(Bắt buộc, > 0)
Chênh lệch: +5,000,000,000 VNĐ (auto-calc, hiển thị
màu xanh nếu tăng, đỏ nếu giảm)
Lý do:
(Bắt buộc, tối đa 500 ký tự)
[Hủy] [Gửi yêu cầu]
5.4 Wireframe - Form yêu cầu điều chỉnh Phase
YÊU CẦU ĐIỀU CHỈNH NGÂN SÁCH PHASE
Phase: [Dropdown [
Ngân sách hiện tại: 20,000,000,000 VNĐ (readonly)
Ngân sách mới:
(Bắt buộc, > 0)
VNĐ
Lý do: Γ
(Bắt buộc, tối đa 500 ký tự)
[Hủy] [Gửi yêu cầu]
5.5 Wireframe - Danh sách yêu cầu & Phê duyệt
DANH SÁCH YÊU CẦU ĐIỀU CHỈNH NGÂN SÁCH
Bộ lọc: [Tất cả ] [Pending ] [Township ]
# Loại Cũ Mới Trạng thái| Ngày
1 Township 50,000,000,000 55,000,000,000 Pending| 05/05
2 Phase 20,000,000,000 18,000,000,000 Approved 04/05
3 Township 40,000,000,000 45,000,000,000| Rejected 03/05
- CHI TIẾT YÊU CẦU #1 (click vào row)
Township: Akari
Giá trị cũ: 50,000,000,000 VNĐ
Giá trị mới: 55,000,000,000 VNĐ (+10%)
Lý do: Bổ sung ngân sách cho Phase mới
Người yêu cầu: Nguyễn Văn A
Ngày tạo: 05/05/2026
[ Phê duyệt] [X Từ chối]
5.6 Wireframe - Dialog từ chối
TỪ CHỐI YÊU CẦU ĐIỀU CHỈNH
Lý do từ chối:
(Bắt buộc, tối đa 500 ký tự)
[Hủy] [Xác nhận từ chối]
5.7 Data Model
Input - Township Adjustment (TownshipAdjustmentRequestDto):
{
"townshipId": 1,
}
"newValue": 55000000000,
"reason": "Bổ sung ngân sách cho Phase mới"
Input - Phase Adjustment (PhaseAdjustmentRequestDto):
{
}
"phaseId": "guid",
"newValue": 18000000000,
"reason": "Giảm ngân sách do thay đổi kế hoạch"
Input - Reject (RejectAdjustmentDto):
{
"reason": "Không đủ cơ sở để tăng ngân sách"
}
Output (BudgetAdjustmentDto):
{
"id": "guid",
"townshipId": 1,
}
"phaseId": null,
"oldValue": 50000000000,
"newValue": 55000000000,
"reason": "Bổ sung ngân sách cho Phase mới",
"requesterId": "guid",
"approverId": null,
"status": "Pending",
"createdDate": "2026-05-05T10:00:00",
"decisionDate": null
5.8 Trạng thái yêu cầu (TransactionStatus)
Giá trị Hiển thị Màu Mô tả
Pending Chờ duyệt Yellow Đang chờ phê duyệt
Confirmed Đã duyệt Green Đã phê duyệt, ngân sách đã cập nhật
Rejected Từ chối Red Đã từ chối
5.9 Business Rules
• Khi phê duyệt, hệ thống tự động cascade tính lại ngân sách các cấp dưới
• Chỉ yêu cầu Pending mới có thể phê duyệt/từ chối
• Lý do từ chối là bắt buộc
6. Màn hình 3.5: Quản lý loại quỹ (BudgetTypeDefinition)
6.1 Mục đích
Cho phép Township Administrator định nghĩa, chỉnh sửa và kích hoạt/vô hiệu hóa các loại
quy ngan sach rieng cho tưng lownship. Thay the việc hardcode 3 quy DМА/Пор
6.2 API Endpoints
Method Endpoint Mô tả
GET /api/budget-type-definitions?townshipId=
{id} Danh sách loại quỹ
POST /api/budget-type-definitions Tạo loại quỹ mới
PUT /api/budget-type-definitions/{id} Cập nhật (DisplayName,
SortOrder)
PUT /api/budget-typedefinitions/{id}/deactivate
/api/budget-type- PUT Kích hoạt lại definitions/{id}/activate
Vô hiệu hóa
6.3 Wireframe - Danh sách loại quỹ
QUẢN LÝ LOẠI QUỸ - [Tên Township] [+ Tạo loại quỹ]
i Mỗi Township tự định nghĩa danh sách loại quỹ riêng.
Loại quỹ đã vô hiệu hóa không thể dùng cho phân bổ mới.
# Mã (Code) Tên hiển thị Thứ tự Trạng thái | Hành động
1 DMA DMA 1 Active [][]
2 Topup Topup 2 Active [][1]
3 CF CF 3 Active [][]
4 FS Quỹ FS 4 Active
5 Reserve Quỹ Dự phòng 5 Inactive
4 Lưu ý: Mã (Code) không thể thay đổi sau khi tạo.
Township phải có ít nhất 1 loại quỹ Active.
6.4 Wireframe - Form tạo loại quỹ mới
TẠO LOẠI QUỸ MỚI
Township: [Dropdown ] (readonly nếu đã chọn context)|
Mã (Code):
(Bắt buộc, chỉ chữ/số/_, tối đa 50 ký tự)
( Không thể thay đổi sau khi tạo)
Tên hiển thị: Π
Thứ tự:
(Bắt buộc, tối đa 200 ký tự)
[]
(Số nguyên, quyết định vị trí hiển thị)
[Hủy] [Tạo loại quỹ]
6.5 Wireframe - Form chỉnh sửa loại quỹ
CHỈNH SỬA LOẠI QUỸ
Mã (Code): DMA (readonly, không đổi)
Tên hiển thị: [DMА
(Bắt buộc, tối đa 200 ký tự)
Thứ tự: [_1_]
[Hủy] [Lưu thay đổi]
6.6 Wireframe - Dialog xác nhận vô hiệu hóa
À VÔ HIỆU HÓA LOẠI QUỸ
Bạn có chắc muốn vô hiệu hóa loại quỹ "FS"?
Loại quỹ sẽ không thể dùng cho phân bổ mới
Dữ liệu hiện tại vẫn được giữ nguyên
Có thể kích hoạt lại bất cứ lúc nào
[Hủy] [Xác nhận vô hiệu hóa]
6.7 Data Model
Input (CreateBudgetTypeDefinitionDto):
{
}
"townshipId": 1,
"code": "Marketing",
"displayName": "Quỹ Marketing",
"sortorder": 4
Input (UpdateBudgetTypeDefinitionDto):
{
}
"displayName": "Quỹ Marketing mới",
"sortorder": 4
Output (BudgetTypeDefinitionDto):
{
}
"id": "guid",
"townshipId": 1,
"code": "Marketing",
"displayName": "Quỹ Marketing",
"sortorder": 4,
"isActive": true
6.8 Validation Rules
code: Bắt buộc, chỉ chứa [a-zA-Z0-9_], tối đa 50 ký tự, unique per Township
displayName : Bắt buộc, tối đa 200 ký tự
sortorder : Số nguyên >= 0
Không cho phép vô hiệu hóa nếu quỹ còn số dư khả dụng > 0 trong Phase Active
• Không cho phép vô hiệu hóa nếu chỉ còn 1 loại quỹ Active
• Code không thể thay đổi sau khi tạo (immutable)
6.9 Business Rules
• Khi tạo Township mới, hệ thống tự tạo 1 loại quỹ mặc định: DMА
Township luôn phải có ít nhất 1 loại quỹ Active
Loai quỹ Inactive vẫn hiển thi trong danh sách nhưng không xuất hiên trong dropdown phân
bổ
Thứ tự (SortOrder) quyết định vị trí hiển thị trong các màn hình Allocation và Dashboard
6.10 UX Notes
• Hiển thị badge count "N active / M total" ở header
Drag-and-drop để sắp xếp thứ tự (cập nhật SortOrder)
Disable nút vô hiệu hóa khi chỉ còn 1 loại quỹ Active
• Hiển thị tooltip giải thích khi nút bị disable
7. Màn hình 4: Phân bổ ngân sách (Allocation)
7.1 Mục đích
Cấu hình cơ cấu master (chia Phase budget thành các quỹ động theo BudgetTypeDefinition)
và phân bổ quỹ vào hạng mục CTKM/HHĐL.
7.2 API Endpoints
Method Endpoint Mô tả
POST /api/allocations/dynamic-master-structure Cấu hình cơ cấu quỹ động
POST /api/allocations/master-structure (Legacy) Cấu hình 3 quỹ cố
định
POST /api/allocations/Budget-categories Phân bổ quỹ → CTKM/HHĐL
GET /api/allocations/integrity-check?townshipId=
{id} Kiểm tra toàn vẹn
7.3 Wireframe - Cấu hình cơ cấu Master (Dynamic)
CẤU HÌNH CƠ CẤU MASTER - [Tên Township]
Phase Active: "Giai đoạn Q1/2026"
Ngân sách Phase: 20,000,000,000 VNĐ
- PHÂN BỎ QUỸ ĐỘNG (Tổng = 100%)
i Danh sách quỹ được lấy từ BudgetTypeDefinition Active
của Township, sắp xếp theo SortOrder.
Loại quỹ (Code) Tên hiển thị Tỷ lệ (%) Số tiền (VNĐ)
H
DMA DMA [ 40 ] %
= 8,000,000,000
Topup Topup [25] % = 5,000,000,000
CF CF [15 ] % = 3,000,000,000
FS Quỹ FS
]
20 ]% = 4,000,000,000
TỔNG 100 % =20,000,000,000
| Tổng tất cả quỹ phải = 100%
! Không thể đặt 0% cho quỹ đã có WBS còn số dư
[Hủy] [Lưu cơ cấu]
7.4 Wireframe - Phân bổ Quỹ → Hạng mục
PHÂN BỔ QUỸ VÀO HẠNG MỤC
Quỹ: DMA | Số tiền quỹ: 10,000,000,000 VNĐ
Hạng mục Tỷ lệ (%) | Số tiền (VNĐ)
CTKM [ 60 ] %
= 6,000,000,000
HHĐL [ 40 ] % = 4,000,000,000
TỔNG 100 % = 10,000,000,000
Tổng CTKM + HHĐL phải = 100%
[Lặp lại cho mỗi quỹ Active của Township]
[Hủy] [Lưu phân bổ]
7.5 Data Model
Input - Dynamic Master Structure (DynamicMasterStructureDto):
{
"townshipId": 1,
}
'entries":
{ "budgetTypeCode": "DMA", "percentage": 40 },
{ "budgetTypeCode": "Topup", "percentage": 25 },
{ "budgetTypeCode": "CF", "percentage": 15 },
{ "budgetTypeCode": "FS", "percentage": 20 }
Input - Legacy Master Structure (MasterStructureDto) - deprecated:
{
"townshipId": 1,
}
"dmaPercentage": 50,
"topupPercentage": 30,
"cfPercentage": 20
Output - Master Structure (MasterStructureResultDto):
{
}
"townshipId": 1,
"phaseType": "Sales",
"funds": [
{ "id": "guid", "budgetType": "DMA", "displayName": "DMA", "allocatedAmount": 8000000€
{ "id": "guid", "budgetType": "Topup", "displayName": "Topup", "allocatedAmount": 500€
{ "id": "guid", "budgetType": "CF", "displayName": "CF", "allocatedAmount": 300000000э
{ "id": "guid", "budgetType": "FS", "displayName": "Quỹ FS", "allocatedAmount": 40000э
Input - Budget Category (BudgetCategoryAllocationInputDto):
{
}
"townshipId": 1,
"BudgetId": "guid",
"promotionPercentage": 60,
"commissionPercentage": 40
Output - Budget Category (BudgetCategoryAllocationDto):
{
"id": "guid",
"BudgetId": "guid",
"promotionPercentage": 60,
"commissionPercentage": 40,
"promotionAmount": 6000000000
}
"commissionAmount": 4000000000
7.6 Validation Rules
Tổng tất cả entries[].percentage phải = 100 (dynamic, không cố định 3 quỹ)
Không cho phép duplicate budgetTypeCode trong danh sách entries
Mỗi budgetTypeCode phải tương ứng với BudgetTypeDefinition Active của Township
Không cho phép đặt percentage = 0 cho quỹ đã có WBS với AvailableBalance > 0
promotionPercentage + commissionPercentage = 100
Mỗi tỷ lệ phải nằm trong khoảng 0-100
Số tiền tự động tính = Phase Budget x Tỷ lệ (hiển thị realtime)
7.7 UX Notes cho Dynamic Budget Types
Danh sách quỹ trong form Allocation được load từ AP| GET /api/budget-type-definitions?
townshipId={id} (chỉ lấy Active)
Sắp xếp theo sortorder ASC
Hiển thị cả code và displayName trong bảng
Khi Township thêm quỹ mới – tự động xuất hiện trong form (không cần code change)
Khi Township vô hiệu hóa quỹ → không hiển thị trong form tạo mới, nhưng vẫn hiển thị
trong lịch sử
8. Màn hình 5: Dashboard số dư ngân sách
8.1 Mục đích
Hiển thị tổng quan số dư ngân sách ở tất cả các cấp: Township → Phase → Budget (dynamic)
→ Category → WBS.
8.2 API Endpoints
Method Endpoint Mô tả
GET /api/allocations/balances/township/{townshipId} Tổng quan Township
GET /api/allocations/balances/phase?townshipId={id} Số dư theo Phase
GET /api/allocations/balances/budget?townshipId={id} Số dư theo Budget
GET /api/allocations/balances/category?townshipId={id} Số dư theo Category
GET /api/allocations/balances/wbs/{wbsCode} Số dư WBS cụ thể
8.3 Wireframe - Dashboard tổng quan
DASHBOARD NGÂN SÁCH - [Tên Township]
TỔNG NGÂN SÁCH
50,000,000,000
VNĐ
ĐÃ SỬ DỤNG
12,500,000,000
VNĐ (25%)
ĐÃ RESERVE
2,000,000,000
VNĐ (4%)
KHẢ DỤNG
35,500,000,000
VNĐ (71%)
Công thức: Tổng - (Đã sử dụng + Reserve)
PROGRESS BAR
25% đã sử dụng
- SỐ DƯ THEO PHASE
Phase Phân bổ Đã dùng Khả dụng %
Phase Q1 20,000,000,000 5,000,000,000 15,000,000,000 25%
Phase cũ 10,000,000,000 7,500,000,000 2,500,000,000 75%
— SỐ DƯ THEO QUỸ & HẠNG MỤC (Dynamic)
Danh sách quỹ hiển thị theo BudgetTypeDefinition, sắp xếp torder
Quỹ Tên hiển thị Phân bổ CTKM Amourunt HHĐL Amount
DMA DMA 8,000,000,000 4,800,00000,000 3,200,000,000
Topup Topup 5,000,000,000 2, 500,00000,000 2,500,000,000
CF CF 3,000,000,000 2,100,000,0 000 900,000,000
FS Quỹ FS 4,000,000,000 2,400,000, 000 1,600,000,,000
TỔNG 20,000,000,000 11,800,000,000 8,200,000,000
8.4 Data Iviodel
TownshipBalanceOverviewDto (Response tổng quan):
{
"townshipId": 1,
"totalBudget": 50000000000,
"totalAllocated": 30000000000,
"totalUsed": 12500000000,
"totalAvailable": 37500000000,
"usagePercentage": 25.0,
"phaseBalances":
{
[
"phaseId": "guid",
"phaseName": "Phase Q1/2026",
"status": "Active",
"allocatedAmount": 20000000000,
"availableBalance": 15000000000,
"usedAmount": 5000000000,
"usagePercentage": 25.0
}
1,
"budgetBalances": [
{
"BudgetId": "guid",
"BudgetType": "DMA",
"displayName": "DMA",
"sortorder": 1,
"allocatedAmount": 10000000000,
"availableBalance": 7000000000,
"usedAmount": 3000000000,
"usagePercentage": 30.0
}
ل
"categoryBalances": [
{
}
1
}
"allocationId": "guid",
"BudgetId": "guid",
"BudgetType": "DMA",
"displayName": "DMA",
"promotionAllocated": 6000000000,
"commissionAllocated": 4000000000,
"promotionPercentage": 60,
"commissionPercentage": 40
8.5 UX Notes
• Sử dụng progress bar có màu gradient (xanh → vàng → đỏ) theo % sử dụng
Cho phép drill-down từ Township → Phase → Budget → WBS
• Hiển thị cảnh báo khi % sử dụng > 80% (vàng) hoặc > 95% (đỏ)
Auto-refresh mỗi 30 giây hoặc có nút refresh thủ công
Bảng "Số dư theo quỹ" render động dựa trên budgetBalances — số cột/dòng không cố
định
Sắp xếp quỹ theo sortorder ASC (lấy từ BudgetTypeDefinition)
Hiển thị displayName thay vì chỉ code cho thân thiện người dùng
9. Màn hình 6: Chương trình Khuyến mãi (СТКМ)
9.1 Mục đích
Tạo, cập nhật chương trình khuyến mãi với phân bổ WBS theo quỹ động. CRM gọi API lấy
Data Rule khi cần tiền kiểm.
9.2 API Endpoints
Method Endpoint Mô tả
POST /api/promotions Tạo chương trình KM
PUT /api/promotions/{id} Cập nhật chương trình
GET /api/promotions/{id}/data-rule Lấy Data Rule (CRM gọi)
9.3 Wireframe - Form tạo/sửa chương trình KM
TẠO CHƯƠNG TRÌNH KHUYẾN MÃI
Township: [Dropdown ]
Phase: [Dropdown ] (Phase gắn với СТКМ)
— THÔNG TIN CHƯƠNG TRÌNH
Tên chương trình: Γ
(Bắt buộc, tối đa 256 ký tự)
Tên quà tặng:
Từ ngày: [dd/MM/yyyy] Đến ngày:[ dd/MM/yyyy]
Tỷ lệ (%): [] % Tiền mặt: [] VNĐ
Số suất: []
Tổng ngân sách: VNĐ (Bắt buộc, > 0)
Diễn giải:
- PHẠM VI ÁP DỤNG
Project: [select ▼] (bỏ trống = toàn Township)
Tower:
Unit:
[Multi-select ] (bỏ trống = tất cả Tower trong Project)|
[Multi-select ▼] (bỏ trống = tất cả Unit trong Tower)
- TỶ LỆ PHÂN BỔ QUỸ ĐỘNG (Tổng = 100%)
i Danh sách quỹ được load từ BudgetTypeDefinition Active
Loại quỹ Tên hiển thị Tỷ lệ (%)
DMA DMA 40 ]%
Topup Topup [ 25 %
CF CF 15 ]%
FS Quỹ FS 20 ]%
TỔNG Π 100 %
Tổng: 100%
- DANH SÁCH WBS (theo từng quỹ)
Quỹ DMA (40% = 4,000,000,000 VNĐ)
Mā WBS Tỷ lệ (%) ☐ Số tiền (auto) Xóa
[WBS-DMA-001 60 1% 2,400,000,000 []
[WBS-DMA-002 1 40 1% 1,600,000,000 [『]
Tổng DMA 100 % 4,000,000,000
[+ Thêm WBS cho DMA]
Quỹ Topup (25% = 2,500,000,000 VNĐ)
Mã WBS Tỷ lệ (%) Số tiền (auto) Xóa
[WBS-TOP-001 ][ 100 ]% 2,500,000,000 []
Tổng Topup 100 % 2,500,000,000
[+ Thêm WBS cho Topup]
Quỹ CF (15% = 1,500,000,000 VNĐ)
Mã WBS Tỷ lệ (%) Số tiền (auto) Xóa
[WBS-CF-001 ] [ 100 ]% 1,500,000,000
Tổng CF 100 % 1,500,000,000
H
ㅏ
[+ Thêm WBS cho CF]
Quỹ FS (20% = 2,000,000,000 VNĐ)
Mã WBS Tỷ lệ (%) Số tiền (auto) Xóa
[WBS-FS-001 ][ 100 ] % 2,000,000,000 [冒]
Tổng FS 100 % 2,000,000,000
[+ Thêm WBS cho FS]
[Hủy] [Lưu nháp] [Lưu]
9.4 Wireframe - Chi tiết chương trình (sau khi tạo)
CHI TIẾT CHƯƠNG TRÌNH KM: "KM Tết 2026"
Trạng thái: Draft Tổng NS: 10,000,000,000 VNĐ
— HÀNH ĐỘNG
[ Chỉnh sửa] [ Xem Data Rule]
-WBS & SỐ DƯ
WBS Code Quỳ% Phân bổ | Khả dụng
WBS-DMA-001 DMA 60% 3,000,000,000 2,800,000,000
WBS-DMA-002 DMA 40% 2,000,000,000 1,950,000,000
WBS-TOP-001 Topup 100% 3,000,000,000 3,000,000,000
WBS-CF-001 CF 100% 2,000,000,000 2,000,000,000
9.5 Data Model
Input (CreatePromotionProgramDto):
{
"townshipId": 1,
"phaseId": "guid",
H
"programName": "KM Tết 2026",
"giftName": "Chiết khấu 3% giá bán",
"startDate": "2026-03-01T00:00:00",
"endDate": "2026-06-30T23:59:59",
"discountRate": 3,
"cashAmount": 0,
"quota": 50,
"description": "Chương trình chiết khấu 3% cho biệt thự song lập",
"scopeProjects": "[{\"Ma\":71,\"Ten\":\"IZUMI\"}]",
"scopeBlocks": "[{\"Ma\":109,\"MaSAP\":\"THӨЗРА9А\",\"Ten\":\"TНӨЗРА9A\"}]",
"scopeUnits": null,
"totalBudget": 10000000000,
"Allocations": ☐
{ "budgetTypeCode": "DMA", "percentage": 40 },
{ "budgetTypeCode": "Topup", "percentage": 25 },
{ "budgetTypeCode": "CF", "percentage": 15 },
,ل
{ "budgetTypeCode": "FS", "percentage": 20 }
"wbsList": [
{ "budgetType": "DMA", "wbsCode": "WBS-DMA-001", "percentage": 60 },
{ "budgetType": "DMA", "wbsCode": "WBS-DMA-002", "percentage": 40 },
{ "budgetType": "Topup", "wbsCode": "WBS-TOP-001", "рercentage": 100 },
{ "budgetType": "CF", "wbsCode": "WBS-CF-001", "percentage": 100 },
{ "budgetType": "FS", "wbsCode": "WBS-FS-001", "percentage": 100 }
}
Output (PromotionProgramDto):
{
"id": "guid",
"townshipId": 1,
"programName": "KM Tết 2026",
"totalBudget": 10000000000,
"status": "Active",
"Allocations": ☐
{ "budgetTypeCode": "DMA", "displayName": "DMA", "percentage": 40 },
{ "budgetTypeCode": "Topup", "displayName": "Topup", "percentage": 25 },
1,
{ "budgetTypeCode": "CF", "displayName": "CF", "percentage": 15 },
{ "budgetTypeCode": "FS", "displayName": "Quỹ FS", "percentage": 20 }
"wbsList": [
{
"id": "guid",
"budgetType": "DMА",
"wbsCode": "WBS-DMA-001",
"percentage": 60,
"allocatedAmount": 2400000000,
"availableBalance": 2400000000
어
}
{
Data Rule Output (PromotionDataRuleDto - từ Package API):
"promotionProgramId": "guid",
"funds": [
"budgetType": "DMA",
"percentage": 40,
"wbsList": [
{ "wbsCode": "WBS-DMA-001", "percentage": 60, "maxBudget": 2400000000 },
{ "wbsCode": "WBS-DMA-002", "percentage": 40, "maxBudget": 1600000000 }
1
}
},
{
"budgetType": "Topup",
"percentage": 25,
"wbsList": [
{ "wbsCode": "WBS-TOP-001", "percentage": 100, "maxBudget": 2500000000 }
1
},
}
"budgetType": "FS",
"percentage": 20,
"wbsList": [
{ "wbsCode": "WBS-FS-001", "percentage": 100, "maxBudget": 2000000000 }
ງ
9.6 Trạng thái chương trình (ProgramStatus)
Giá trị Hiển thị Màu Mô tả
Draft Draft Yellow Nháp, có thể chỉnh sửa
Active Active Green Đang hoạt động
Closed Closed Dark Đã đóng
9.7 Validation Rules
• Tổng Allocations[].percentage phải = 100 (dynamic, không cố định 3 quỹ)
Mỗi budgetTypeCode trong Allocations phải là BudgetTypeDefinition Active của Township
• Tổng WBS % trong mỗi quỹ = 100
totalBudget > 0
programName bắt buộc, tối đa 256 ký tự
wbsCode bắt buộc, tối đa 50 ký tự
budgetType trong wbsList phải match với một entry trong Allocations
10. Màn hình 7: Chính sách Hoa hồng (HHĐL)
10.1 Mục đích
Tạo, cập nhật chính sách hoa hồng đại lý. IMS gọi API lấy WBS Payload khi cần tạo
Commission_Master.
10.2 API Endpoints
Method Endpoint Mô tả
POST /api/commissions Tạo chính sách HН
PUT /api/commissions/{id} Cập nhật chính sách
GET /api/commissions/{id}/wbs-payload Lấy WBS Payload (IMS gọi)
10.3 Wireframe - Form tạo/sửa chính sách HH
TẠO CHÍNH SÁCH HOA HỒNG ĐẠI LÝ
Township: [Dropdown ]
Tên chính sách: Π
(Bắt buộc, tối đa 256 ký tự)
Tổng ngân sách: VNĐ
(Bắt buộc, > 0)
- TỶ LỆ PHÂN BỔ QUỸ ĐỘNG (Tổng = 100%)
i Danh sách quỹ được load từ BudgetTypeDefinition Active
Loại quў | Tên hiển thị Tỷ lệ (%)
DMA DMA Π 40 ]%
Topup Topup Γ 35 ]%
CF
TỔNG
CF 25 ]%
100 %
- DANH SÁCH WBS (cấu trúc giống CТКМ)
[Giống cấu trúc WBS của màn hình CTKM - xem mục 8.3]
[Hủy] [Lưu nháp] [Lưu]
10.4 Data Model
Input (CreateCommissionPolicyDto):
{
"townshipId": 1,
"policyName": "HH Đại lý Q1/2026"
"totalBudget": 800000000е,
"fundAllocations":[
{ "budgetTypeCode": "DMA", "percentage": 40 },
{ "budgetTypeCode": "Topup", "percentage": 35 },
{ "budgetTypeCode": "CF", "percentage": 25 }
,ل
"wbsList": [
}
{ "budgetType": "DMA", "wbsCode": "WBS-COM-DMA-001", "percentage": 100 },
{ "budgetType": "Topup", "wbsCode": "WBS-COM-ТОР-001", "percentage": 100 },
{ "budgetType": "CF", "wbsCode": "WBS-COM-CF-001", "percentage": 100 }
Output (CommissionPolicyDto):
{
"id": "guid",
"townshipId": 1,
"policyName": "HH Đại lý Q1/2026",
"totalBudget": 8000000000,
"status": "Active",
"fundAllocations": [
,
{ "budgetTypeCode": "DMA", "displayName": "DMA", "percentage": 40 },
{ "budgetTypeCode": "Topup", "displayName": "Topup", "percentage": 35 },
{ "budgetTypeCode": "CF", "displayName": "CF", "percentage": 25 }
"wbsList": [
{
"id": "guid",
"budgetType": "DMA",
"wbsCode": "WBS-COM-DMA-001",
"percentage": 100,
"allocatedAmount": 3200000000,
"availableBalance": 3200000000
}
WBS Payload (CommissionWBSPayloadDto - từ Package API):
"commissionPolicyId": "guid",
"funds": [
"budgetType": "DMA",
"percentage": 40,
"wbsList": [
{ "wbsCode": "WBS-COM-DMA-001", "percentage": 100, "maxBudget": 3200000000 }
},
{
"budgetType": "Topup",
"percentage": 35,
"wbsList":
{ "wbsCode": "WBS-COM-TOP-001", "рercentage": 100, "maxBudget": 2800000000 }
}
}
10.5 Lưu ý
Cấu trúc UI gần giống CTKM, có thể tái sử dụng component
• Khác biệt: IMS chủ động gọi API lấy payload (pull), Budget Management không push
• Trạng thái giống CTKM: Draft → Active → Closed
11. Enums và trạng thái
11.1 PhaseStatus
Active = 0 Hoạt động (nhiều Phase Active đồng thời)
Locked = 1 Đã khóa (khóa thủ công)
11.2 ProgramStatus (dùng cho cả CTKM và HHĐL)
Draft = 0 Nháp (có thể chỉnh sửa)
Active = 1 Hoạt động
Closed = 2 → Đã đóng
11.3 TransactionStatus
Pending = 0
Confirmed = 1
Rejected = 2
WaitingApproval = 3
Chờ xử lý
Đã xác nhận
Đã từ chối
→ Chờ phê duyệt ngoại lệ
11.5 Budget Types (Dynamic - không còn hardcode)
Từ v2.0: Budget Types không còn là enum cố định.
Mỗi Township tự định nghĩa qua BudgetTypeDefinition.
Mặc định: "DMA"
Ví dụ mở rộng: "Topup", "CF", "FS", "Reserve", ..
Frontend lấy danh sách từ API: GET /api/budget-type-definitions?townshipId={id}
12. API Endpoints tổng hợp
Budget Type Definition (Mới - Dynamic Budget Types)
Method Endpoint Mô tả
GET /api/budget-type-definitions?townshipId=
{id} Danh sách loại quỹ
POST /api/budget-type-definitions Tạo loại quỹ mới
PUT /api/budget-type-definitions/{id} Cập nhật (DisplayName,
SortOrder)
PUT /api/budget-typedefinitions/{id}/deactivate Vô hiệu hóa
/api/budget-type- PUT Kích hoạt lại definitions/{id}/activate
Township Budget
Method Endpoint Mô tả
POST /api/township-budgets Thiết lập ngân sách tổng
Lay tnong tin ngan sacn
Phase
Method Endpoint
POST /api/phases
Mô tả
Tạo Phase mới (auto
Active)
PUT /api/phases/{id}/lock Khóa Phase thủ công
GET /api/phases?townshipId={id} Danh sách Phase
GET /api/phases/active?townshipId={id} Danh sách Phase Active
GET /api/phases/by-unit?unitId={id}&townshipId=
{id} Tìm Phase theo Unit
Allocation
Method Endpoint Mô tả
POST /api/allocations/dynamic-master-structure Cấu hình cơ cấu quỹ
động
POST /api/allocations/master-structure (Legacy) Cấu hình 3 quỹ
cố định
POST /api/allocations/Budget-categories Phân bổ quỹ → hạng
mục
GET /api/allocations/balances/township/{townshipId} Tổng quan số dư
GET /api/allocations/balances/phase?townshipId={id} Số dư Phase
GET /api/allocations/balances/budget?townshipId={id{ Số dư Budget
GET /api/allocations/balances/category?townshipId=
{id}
Số dư Category
GET /api/allocations/balances/wbs/{wbsCode} Số dư WBS
GET /api/allocations/integrity-check?townshipId={id} Kiểm tra toàn vẹn
Promotion (CTKM)
Method Endpoint Mô tả
POST /api/promotions Tạo chương trình KM
PUT chươna trìnl
GET /api/promotions/{id}/data-rule Lấy Data Rule (CRM gọi)
Commission (HHĐL)
Method Endpoint Mô tả
POST /api/commissions
PUT /api/commissions/{id}
Tạo chính sách HH
Cập nhật chính sách
GET /api/commissions/{id}/wbs-payload Lấy WBS Payload (IMS gọi)
Budget Adjustment
Method Endpoint Mô tả
POST /api/budget-adjustments/township Yêu cầu điều chỉnh Township
POST /api/budget-adjustments/phase Yêu cầu điều chỉnh Phase
PUT /api/budget-adjustments/{id}/approve Phê duyệt
PUT /api/budget-adjustments/{id}/reject Từ chối
Phụ lục: Navigation Structure (Sidebar)
Dashboard
Tổng quan ngân sách
Ngân sách
Township Budget
Phase Management
Loại quỹ (Budget Types) MỚI
— Phân bổ (Allocation)
- Cơ cấu Master (Dynamic)
— Phân bổ Hạng mục
T Chương trình
Khuyến mãi (CTKM)
Hoa hồng (HHĐL)
Điều chỉnh
- Yêu cầu điều chỉnh
Phê duyệt điều chỉnh