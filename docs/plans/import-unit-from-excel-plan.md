# Plan: Import Unit từ Excel Template (xử lý hoàn toàn ở FE)

> Tài liệu này là **plan thiết kế** cho một agent AI (hoặc dev) triển khai sau này.
> Không thực hiện code trong phạm vi tài liệu này — chỉ mô tả rõ scope, flow, data
> contract và các bước cần làm để khi bắt tay vào code không cần đoán lại kiến trúc.

## 1. Bối cảnh & vị trí thay đổi

Tính năng nằm trong **Product Card** của `BudgetScopeMapping.tsx`
(`src/scenes/budget/budgetPhase/components/BudgetScopeMapping.tsx`), component dùng chung
cho cả **Budget Phase** (`ModalCreateEditPhase.tsx`) và **Promotion**
(`ModalCreateEditPromotion.tsx` / `usePromotionForm.ts`).

Hiện tại Product Card chỉ có 1 nút **"+ Thêm"** (`PHASE_MODAL_BTN_ADD`) mở
`AddBudgetProductModal` (`addProductModal.tsx`) để chọn unit **thủ công** (tick chọn từ
bảng có sẵn, gọi API `budgetService.getUnitByBlock({ blockIds })`).

Yêu cầu: thêm 1 nút thứ 2 cạnh nút "+ Thêm" hiện tại — **"Import từ Excel"** — mở ra một
modal riêng cho phép người dùng tải template, điền mã SAP + tên sản phẩm, import file lên,
review kết quả (validate theo block đang chọn), rồi xác nhận để đẩy các unit hợp lệ vào
đúng bảng `selectedProducts` như flow thủ công.

**Nguyên tắc quan trọng:** modal import mới **không thay đổi contract của
`BudgetScopeMapping`**. Nó chỉ là một entry point khác dẫn đến cùng một `onSave` handler
(`handleSaveProducts`) mà `AddBudgetProductModal` đang dùng — nhờ vậy `ModalCreateEditPhase`
và `ModalCreateEditPromotion` không cần sửa gì cả.

## 2. Các file liên quan (đọc trước khi code)

| File | Vai trò |
|---|---|
| `src/scenes/budget/budgetPhase/components/BudgetScopeMapping.tsx` | Nơi thêm nút mới + mount modal mới (Product Card, dòng ~253-269) |
| `src/scenes/budget/budgetPhase/components/addProductModal.tsx` | Flow thủ công cần mirror: cách gọi `getUnitByBlock`, cách join `blockName`, cách trả `onSave(selectedRows)` |
| `src/scenes/budget/budgetPhase/components/addBlockModal.tsx` | Định nghĩa `BudgetBlockDto` |
| `src/services/budget/budgetService.ts` | Hàm `getUnitByBlock({ blockIds })` (dòng 21-24), API `GET /api/services/app/BudgetTownship/GetUnitByBlock` |
| `src/scenes/requestPriceAndSalePolicy/.../importUnitPopup/index.tsx` | Convention parse Excel bằng `xlsx` + `Upload.Dragger` (copy pattern, không copy business logic) |
| `src/scenes/budget/budgetPhase/components/ModalCreateEditPhase.tsx` | Nơi có state `projects` ({id, name}[]) — cần truyền xuống nếu muốn hiển thị tên dự án trong modal import |
| `.amazonq/rules/translate-keys.md` | Quy tắc đặt tên & đăng ký i18n key mới (`L("...")`) |

## 3. Data contract hiện có (không đổi)

```ts
// addBlockModal.tsx
interface BudgetBlockDto {
  id: number
  name: string
  codeSAP: string
  projectId: number
  description: string
}

// addProductModal.tsx
interface BudgetProductDto {
  id: number
  name: string        // tên sản phẩm/unit
  codeSAP: string      // mã SAP
  blockId: number
  description: string
}
```

API: `budgetService.getUnitByBlock({ blockIds: number[] })` → trả về `BudgetProductDto[]`
**toàn bộ unit thuộc các block truyền vào** (không có `blockName`, phải tự join với
`selectedBlocks` bằng `blockId === block.id`, giống `addProductModal.tsx` dòng 106-113).

`BudgetScopeMapping.handleSaveProducts(items: BudgetProductDto[])` → `onChange(selectedBlocks, items)`.
Đây là **replace toàn bộ** `selectedProducts`, không phải append.

> **Cập nhật (theo yêu cầu thực tế):** modal import **không merge** với `selectedProducts`
> hiện tại. Danh sách import là chuẩn — kết quả cuối cùng đúng bằng các dòng hợp lệ trong
> file import, không quan tâm trước đó đã chọn bao nhiêu item thủ công. Ví dụ: đang chọn 20
> item thủ công, import 5 item hợp lệ → sau khi xác nhận chỉ còn 5 item.

## 4. UX Flow chi tiết

### Bước 0 — Entry point
Trong Product Card header của `BudgetScopeMapping.tsx`, thêm nút thứ 2:

```
[+ Thêm]   [Import từ Excel]
```

- Disable khi `!hasProjects` (đồng bộ điều kiện với nút "+ Thêm").
- Disable/hiện tooltip cảnh báo khi `selectedBlocks.length === 0` (import cần biết block để
  validate — nếu chưa chọn block nào thì không có gì để đối chiếu). Có thể fallback dùng
  `allBlock` giống cách `AddBudgetProductModal` đang fallback
  (`selectedBlocks.length > 0 ? selectedBlocks : allBlock`), để giữ hành vi nhất quán.
- Ẩn khi `isDetail === true` (giống nút "+ Thêm").

### Bước 1 — Modal "Import Unit" mở ra, step 1: hướng dẫn + upload

Modal mới: `ImportBudgetProductModal` (file mới, sibling `addProductModal.tsx`/`addBlockModal.tsx`).

Nội dung step 1:
1. **Thông tin context** (read-only, không phải form):
   - Dự án: liệt kê tên các project đang áp dụng (`projects` — cần thêm prop mới nếu
     `BudgetScopeMapping` chưa có tên, chỉ có id; xem mục 6).
   - Danh sách block đang chọn: render dạng tag/chip list `selectedBlocks.map(b => b.description || b.name)`.
   - Nếu `selectedBlocks.length === 0`: hiển thị block rơi vào fallback `allBlock` (tất cả
     block của project) và ghi rõ trong warning là "toàn bộ block của dự án".
2. **Warning** (antd `Alert type="warning"`):
   > "Chỉ các mã unit thuộc các block đang chọn ở trên mới được import. Các mã SAP không
   > thuộc block đang chọn sẽ bị đánh dấu lỗi ở bước review."
3. **Nút "Tải template"**: sinh file Excel client-side, KHÔNG gọi API (xem mục 5).
4. **Upload.Dragger** (antd, `beforeUpload` trả `false` để chặn upload thật, giống
   `importUnitPopup/index.tsx`): nhận file `.xlsx`/`.xls`/`.csv`, parse bằng `XLSX.read` +
   `sheet_to_json`.
5. Validate cơ bản ngay khi parse xong (trước khi qua bước review):
   - File rỗng / không đúng 2 cột `Mã SAP` / `Tên sản phẩm` → show lỗi inline, không cho
     qua bước 2.
   - Số dòng dữ liệu quá lớn (tuỳ chọn, ví dụ > 1000 dòng) → warning nhưng vẫn cho qua.
6. Nút **"Tiếp theo"** (chuyển sang step review) — disable nếu chưa import file hoặc file
   không có dòng nào hợp lệ để parse.

### Bước 2 — Review table (validate + phân trang)

Khi vào step 2:
1. Gọi `budgetService.getUnitByBlock({ blockIds: (selectedBlocks.length ? selectedBlocks : allBlock).map(b => b.id) })`
   — **y hệt lời gọi trong `AddBudgetProductModal`**, không phải API mới.
2. Với mỗi dòng đã parse từ Excel (`{ codeSAP, name }` theo dữ liệu người dùng nhập), đối
   chiếu với kết quả API (danh sách unit hợp lệ thuộc block đang chọn):
   - **Match theo `codeSAP`** (trim, so sánh không phân biệt hoa/thường để tránh lỗi do
     người dùng gõ sai case).
   - Nếu tìm thấy → dòng **hợp lệ**: lấy `id`, `blockId`, `name` (ưu tiên dữ liệu server,
     không dùng tên người dùng gõ trong Excel để tránh sai lệch dữ liệu), join `blockName`
     giống `addProductModal.tsx`.
   - Nếu không tìm thấy → dòng **lỗi**, gắn `errorMessage`, ví dụ:
     - `"Mã SAP không thuộc các block đang chọn"` (không có trong response API)
     - `"Thiếu mã SAP"` (dòng Excel rỗng cột Mã SAP)
     - `"Mã SAP bị trùng trong file import"` (duplicate trong chính file Excel)
3. **Sắp xếp**: dòng lỗi lên đầu (`sort` theo `isValid` tăng dần, tức `false` trước `true`),
   giữ thứ tự gốc trong từng nhóm (stable sort).
4. **Bảng review** (antd `Table`, client-side pagination, theo pattern của
   `BudgetScopeMapping`'s Block/Product card — không cần dùng `DataTableBudget` vì đây là
   modal, không phải trang list):
   - Cột: `#`, `Mã SAP`, `Tên sản phẩm` (từ Excel hoặc từ server nếu match), `Block` (nếu
     match được), `Trạng thái` (badge Hợp lệ/Lỗi), `Ghi chú lỗi`.
   - `pagination={{ pageSize: 10, showTotal, showSizeChanger: false }}`.
   - `rowClassName`: style riêng cho dòng lỗi (ví dụ nền đỏ nhạt) để dễ nhận diện kể cả sau
     khi đã sort.
   - Header của bảng show tổng số: "X hợp lệ / Y lỗi / Z tổng".
5. Nút **"Quay lại"** (về step 1, giữ lại file đã chọn) và **"Xác nhận"**.
   - **"Xác nhận" chỉ active nếu có ít nhất 1 dòng hợp lệ.** Nếu tất cả lỗi, disable và show
     hint.
   - Khi bấm Xác nhận: chỉ lấy các dòng **hợp lệ**, hiển thị confirm phụ (antd `Modal.confirm`
     hoặc đơn giản là toast) nếu có dòng lỗi bị loại bỏ: "N dòng lỗi sẽ không được import."

### Bước 3 — Xác nhận & đóng modal

1. Lấy toàn bộ dòng **hợp lệ** trong bảng review (đã enrich `blockName`, đúng shape
   `BudgetProductDto`), dedupe theo `id` (trường hợp file import bị trùng dòng nhưng match
   cùng 1 unit).
2. Gọi `onSave(importedProducts)` — **thay thế hoàn toàn** `selectedProducts` hiện tại, không
   merge/union với các item đã chọn thủ công trước đó. Modal cha `BudgetScopeMapping` xử lý
   y hệt `handleSaveProducts`, không cần thêm callback riêng.
3. Đóng modal, reset toàn bộ state nội bộ (file, parsed rows, review data, step).

## 5. Thiết kế Excel Template (client-side, không gọi API)

Dùng `xlsx` (đã có sẵn trong `package.json`, không thêm dependency mới):

```ts
import * as XLSX from "xlsx"

const downloadTemplate = () => {
  const ws = XLSX.utils.json_to_sheet([
    { "Mã SAP": "", "Tên sản phẩm": "" },
  ])
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, "Template")
  XLSX.writeFile(wb, "import_unit_template.xlsx")
}
```

- Header tiếng Việt đúng như PO yêu cầu: `Mã SAP`, `Tên sản phẩm`.
- Không set thêm cột nào khác (không cần `blockId`/`id` vì người dùng không biết được các
  ID nội bộ — họ chỉ nhập mã SAP).
- Parse ngược lại khi import, map theo đúng tên cột (không theo index, để tránh lỗi nếu
  người dùng chèn thêm cột hoặc đổi thứ tự):

```ts
const rows = XLSX.utils.sheet_to_json<any>(sheet, { raw: false })
const parsed = rows.map((r) => ({
  codeSAP: String(r["Mã SAP"] ?? "").trim(),
  name: String(r["Tên sản phẩm"] ?? "").trim(),
}))
```

- Bỏ qua dòng hoàn toàn rỗng (cả 2 cột đều blank) trước khi đưa vào bước review.

## 6. Thay đổi API/props cần thêm (nếu muốn hiển thị tên dự án)

`BudgetScopeMapping` hiện chỉ nhận `projectId`/`projectIds` (số), không có tên. Có 2 lựa chọn:

- **Lựa chọn A (khuyến nghị, ít thay đổi nhất):** không hiển thị tên project trong modal
  import, chỉ hiển thị **danh sách block đang chọn** (đã có sẵn qua `selectedBlocks`). Vẫn
  đáp ứng đúng yêu cầu cốt lõi ("có dự án" có thể hiểu là hiển thị id/label ngắn, không bắt
  buộc phải là tên đầy đủ).
- **Lựa chọn B:** thêm prop `projects?: { id: number; name: string }[]` vào
  `BudgetScopeMappingProps`, truyền từ `ModalCreateEditPhase`/`ModalCreateEditPromotion`
  (cả 2 đều đã có state `projects` sẵn — chỉ cần pass thêm 1 prop, không phải fetch mới).
  Đây là thay đổi nhỏ, không breaking, props optional.

→ Quyết định cuối cùng cần confirm với PO/dev khi bắt tay code, nhưng **đề xuất Lựa chọn B**
vì UI rõ ràng hơn và effort thấp.

## 7. Component/file breakdown (để implement sau)

### File mới
- `src/scenes/budget/budgetPhase/components/importProductModal.tsx`
  - Export component `ImportBudgetProductModal` + có thể export lại type dùng chung
    (`ImportedUnitRow`, không cần export `BudgetProductDto` mới vì tái dùng type từ
    `addProductModal.tsx`).
  - State nội bộ: `step: "upload" | "review"`, `parsedRows`, `reviewRows`, `loading`,
    `currentPage`.
  - Không cần Zustand/mobx store riêng — theo đúng convention hiện tại (plain `useState`,
    props/callback).

### File sửa
- `BudgetScopeMapping.tsx`:
  - Thêm state `importModalVisible`.
  - Thêm nút "Import từ Excel" cạnh nút "+ Thêm" trong Product Card header.
  - Mount `{importModalVisible && <ImportBudgetProductModal ... onSave={handleSaveProducts} />}`
    — **tái dùng `handleSaveProducts` đã có**, không viết handler mới.
  - (Nếu chọn Lựa chọn B ở mục 6) thêm prop `projects` vào `BudgetScopeMappingProps` và
    truyền tiếp vào `ImportBudgetProductModal`.
- `ModalCreateEditPhase.tsx` / `ModalCreateEditPromotion.tsx` (chỉ nếu chọn Lựa chọn B):
  thêm `projects={projects}` khi render `<BudgetScopeMapping ... />`.

### Không cần sửa
- `addProductModal.tsx`, `addBlockModal.tsx`, `budgetService.ts` — dùng lại nguyên trạng.

## 8. i18n keys cần thêm

Theo `translate-keys.md`, đặt tên theo pattern `mànHình_thànhPhần_keyCầnDịch`. Namespace đề
xuất: `BUDGET_IMPORT_UNIT_*`.

| Key | VI | EN |
|---|---|---|
| `BUDGET_IMPORT_UNIT_BTN` | Import từ Excel | Import from Excel |
| `BUDGET_IMPORT_UNIT_MODAL_TITLE` | Import unit từ Excel | Import unit from Excel |
| `BUDGET_IMPORT_UNIT_DOWNLOAD_TEMPLATE` | Tải template | Download template |
| `BUDGET_IMPORT_UNIT_WARNING` | Chỉ các mã unit thuộc các block đang chọn mới được import | Only unit codes belonging to the selected blocks will be imported |
| `BUDGET_IMPORT_UNIT_SELECTED_BLOCKS` | Block đang chọn | Selected blocks |
| `BUDGET_IMPORT_UNIT_UPLOAD_HINT` | Kéo thả hoặc chọn file Excel đã điền | Drag & drop or select the filled Excel file |
| `BUDGET_IMPORT_UNIT_NEXT` | Tiếp theo | Next |
| `BUDGET_IMPORT_UNIT_BACK` | Quay lại | Back |
| `BUDGET_IMPORT_UNIT_REVIEW_TITLE` | Kết quả kiểm tra | Review result |
| `BUDGET_IMPORT_UNIT_STATUS_VALID` | Hợp lệ | Valid |
| `BUDGET_IMPORT_UNIT_STATUS_ERROR` | Lỗi | Error |
| `BUDGET_IMPORT_UNIT_ERROR_NOT_IN_BLOCK` | Mã SAP không thuộc các block đang chọn | SAP code does not belong to the selected blocks |
| `BUDGET_IMPORT_UNIT_ERROR_EMPTY_CODE` | Thiếu mã SAP | Missing SAP code |
| `BUDGET_IMPORT_UNIT_ERROR_DUPLICATE` | Mã SAP bị trùng trong file import | Duplicate SAP code in the import file |
| `BUDGET_IMPORT_UNIT_CONFIRM` | Xác nhận | Confirm |
| `BUDGET_IMPORT_UNIT_SUMMARY` | {valid} hợp lệ / {error} lỗi / {total} tổng | {valid} valid / {error} errors / {total} total |
| `BUDGET_IMPORT_UNIT_NO_BLOCK_SELECTED` | Chưa chọn block, sẽ áp dụng cho toàn bộ block của dự án | No block selected, will apply to all blocks in the project |

(Danh sách key này là đề xuất — agent code sau cần rà lại text cuối cùng trước khi gọi API
đăng ký translate.)

## 9. Edge cases cần xử lý

- File Excel sai định dạng cột (không có header `Mã SAP`/`Tên sản phẩm`) → báo lỗi ngay ở
  step upload, không cho qua review.
- File rỗng (0 dòng data) → báo lỗi, không cho qua review.
- Mã SAP trùng trong file Excel → đánh dấu lỗi cho **các dòng trùng từ dòng thứ 2 trở đi**
  (giữ dòng đầu tiên hợp lệ nếu match được server), tránh insert unit trùng `id` vào bảng.
- Unit đã tồn tại sẵn trong `selectedProducts` (người dùng đã chọn thủ công trước đó, giờ
  import lại đúng mã đó) → không lỗi ở bước review; nhưng do danh sách import là chuẩn
  (replace), các item đã chọn thủ công mà **không** có trong file import sẽ bị loại khỏi
  bảng sau khi xác nhận.
- Selected blocks rỗng: theo mục Bước 0, fallback dùng `allBlock` (toàn bộ block của dự án)
  để đồng bộ hành vi với `AddBudgetProductModal`.
- Đổi block đang chọn *sau khi* đã mở modal import nhưng *trước khi* xác nhận: modal import
  được mount độc lập theo `visible` (đóng lại reset state) nên không cần lo re-sync — nếu
  user đổi block họ phải đóng modal & mở lại là an toàn nhất (giữ đơn giản, không cần
  realtime sync 2 modal).
- Người dùng đóng modal (Cancel) ở bất kỳ step nào → không có side-effect, `selectedProducts`
  ở component cha giữ nguyên (chỉ `onSave` mới `onChange`).
- File quá lớn (ví dụ >5MB hoặc hàng nghìn dòng): parse `xlsx` là đồng bộ trên main thread,
  cần cân nhắc show loading spinner khi parse để tránh UI freeze cảm giác "đứng máy" (không
  cần Web Worker cho scope này trừ khi thực tế gặp file rất lớn).

## 10. Thứ tự implement đề xuất (cho agent code sau)

1. Tạo `importProductModal.tsx` với step 1 (UI tĩnh: warning, danh sách block, nút download
   template, Upload.Dragger) — chưa cần logic parse.
2. Implement `downloadTemplate()` bằng `xlsx`, test tải file, mở bằng Excel kiểm tra đúng 2
   cột header.
3. Implement `handleFileUpload` parse Excel → `parsedRows`, validate cột/format, chuyển
   step khi hợp lệ.
4. Implement step 2: gọi `getUnitByBlock`, match + validate + sort lỗi lên đầu, render table
   với pagination.
5. Implement `onSave` khi bấm Xác nhận (replace toàn bộ `selectedProducts` bằng danh sách
   import hợp lệ, dedupe theo `id`, không merge với lựa chọn thủ công trước đó).
6. Wire vào `BudgetScopeMapping.tsx`: thêm nút, thêm state, mount modal, (tuỳ chọn) thêm prop
   `projects` và truyền từ 2 modal cha.
7. Đăng ký các i18n key mới theo `translate-keys.md` (cả `vi` và `en`).
8. Test thủ công: luồng thành công (toàn bộ hợp lệ), luồng có lỗi (mã sai/không thuộc block),
   luồng trùng mã, luồng import thay thế hoàn toàn danh sách đã chọn thủ công trước đó
   (ví dụ đang chọn 20 item, import 5 item hợp lệ → kết quả còn đúng 5 item), luồng đổi
   block giữa
   Phase và Promotion (đảm bảo dùng chung modal không lỗi).
9. Áp dụng cho cả `ModalCreateEditPhase.tsx` (Sales & Technical phase) và
   `ModalCreateEditPromotion.tsx` — vì cả hai đều dùng chung `BudgetScopeMapping`, việc test
   ở cả 2 nơi là cần thiết dù code chỉ viết 1 lần.

## 11. Ngoài phạm vi (out of scope)

- Không thêm API mới ở BE — toàn bộ xử lý file ở FE, chỉ tái dùng API `GetUnitByBlock` sẵn có.
- Không cần lưu lịch sử import hay audit log.
- Không hỗ trợ nhiều sheet trong 1 file Excel (chỉ đọc sheet đầu tiên, theo đúng convention
  hiện có ở `importUnitPopup/index.tsx`).
- Không tự động tạo mới unit nếu mã SAP không tồn tại trong hệ thống — mã SAP không match
  luôn là "lỗi", không có flow tạo mới.
