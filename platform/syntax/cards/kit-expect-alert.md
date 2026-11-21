---
id: kit-expect-alert
title: ALERT / has / expectAlert / expectNoAlert — khẳng định cảnh báo của đơn theo đúng định nghĩa của app
cat: C
summary: ALERT là bảng mã cảnh báo → { severity, description } của app; has(...codes) tạo predicate "có đủ các mã này"; expectAlert khẳng định một mã có mặt với đúng mức độ và câu chữ; expectNoAlert khẳng định các mã vắng mặt — với thông điệp liệt kê mọi cảnh báo đang có.
related: kit-read-row-alerts, kit-state-when, kit-holds-for, as-const, keyof-typeof, higher-order-function, array-some-every, conv-failure-messages
---

## Là gì

Tab **Alerts** của một đơn là danh sách thẻ: **mã** (`PEND-CONF`), **mô tả**, **mức độ** (Info / Medium / High). Test case thường nói "đơn có cảnh báo X". Kiểm tra cho đúng nghĩa là kiểm tra **cả ba**: mã có mặt, mức độ đúng, câu chữ đúng.

- **`ALERT`** — một bảng tra (`as const`) của mọi mã app định nghĩa:

| Mã | Mức độ | Mô tả |
|---|---|---|
| `PEND-CONF` | Info | Pending confirmation |
| `PEND-OVERDUE` | Medium | Pending confirmation is overdue |
| `NO-SUPPLY` | High | No supply is linked to the sales order |
| `DUE-SOON` | Medium | Requested delivery date is less than one month away |
| `PRIORITIZED` | Info | The order is prioritized |

- **`AlertCode`** = `keyof typeof ALERT` ([keyof typeof](#/syntax/keyof-typeof)) — chỉ năm chuỗi trên được chấp nhận; gõ sai mã là **lỗi biên dịch**.
- **`has(...codes)`** — một **hàm trả về hàm** ([higher-order function](#/syntax/higher-order-function)), dùng làm predicate cho [stateWhen](#/syntax/kit-state-when).
- **`expectAlert` / `expectNoAlert`** — các assertion có thông điệp nêu nguyên nhân.

## Cú pháp

```ts
import { ALERT, has, expectAlert, expectNoAlert, describeAlerts, type AlertCode } from '@utils/orders';

has(...codes: AlertCode[]): (alerts: RowAlert[]) => boolean
expectAlert(alerts: RowAlert[], code: AlertCode, order: string): void
expectNoAlert(alerts: RowAlert[], codes: AlertCode[], order: string): void
describeAlerts(alerts): string        // 'PEND-CONF (Info), NO-SUPPLY (High)' or '(none)'
```

## Bên trong — từng bước

**`has(...codes)`** → `(alerts) => codes.every(c => alerts.some(a => a.code === c))` ([some/every](#/syntax/array-some-every)).

**`expectAlert(alerts, code, order)`**:
1. `alert = alerts.find(a => a.code === code)`.
2. `expect(alert, '<order>: no <code> on the Alerts tab — it holds <describeAlerts>').toBeDefined()`.
3. `expect(alert.severity, '<order>: <code> severity').toBe(ALERT[code].severity)`.
4. `expect(alert.description, '<order>: <code> wording').toBe(ALERT[code].description)`.

**`expectNoAlert(alerts, codes, order)`**: `present = codes.filter(có mặt)`; `expect(present, '<order>: <present> still on the Alerts tab — it holds …').toEqual([])` — so với `[]` nên thông điệp hiện **đúng những mã thừa**.

Chạy được:

```ts try
const ALERT = {
  'PEND-CONF': { severity: 'Info', description: 'Pending confirmation' },
  'NO-SUPPLY': { severity: 'High', description: 'No supply is linked to the sales order' },
} as const;
type AlertCode = keyof typeof ALERT;
type RowAlert = { code: string; description: string; severity: string };
const has = (...codes: AlertCode[]) => (alerts: RowAlert[]) => codes.every((c) => alerts.some((a) => a.code === c));
const describeAlerts = (alerts: RowAlert[]) => alerts.map((a) => `${a.code} (${a.severity})`).join(', ') || '(none)';

const alerts: RowAlert[] = [{ code: 'PEND-CONF', severity: 'Info', description: 'Pending confirmation' }];
console.log(has('PEND-CONF')(alerts), has('PEND-CONF', 'NO-SUPPLY')(alerts));   // true false
console.log(describeAlerts(alerts), '|', describeAlerts([]));
const wrong = alerts.find((a) => a.code === 'PEND-CONF')!;
console.log(wrong.severity === ALERT['PEND-CONF'].severity ? 'severity ok' : 'severity differs');
```

## Ví dụ

```ts
const state = await stateWhen(page, grid, (s) => has('NO-SUPPLY')(s.alerts), `${SO} has no NO-SUPPLY yet`);
expectAlert(state.alerts, 'NO-SUPPLY', SO);

const linked = await stateWhen(page, grid, (s) => s.values['Linked Purchase Order'] === PO && !has('NO-SUPPLY')(s.alerts), `${SO} is not linked to ${PO} yet`);
expectNoAlert(linked.alerts, ['NO-SUPPLY'], SO);   // anchored: the link IS there, so the absence means something
```

## Bẫy nó chặn giúp bạn

- **Gõ sai mã** (`'PEND_CONF'`) → TypeScript báo lỗi trước khi chạy.
- **Chỉ kiểm tra mã** mà bỏ qua mức độ/câu chữ → thay đổi định nghĩa cảnh báo lọt qua.
- **Thông điệp "expected undefined to be defined"** vô nghĩa → luôn kèm đơn nào và tab đang có gì.

## Lỗi hay gặp

- **`expectNoAlert` trên một lần đọc không có neo** → panel trống / đọc quá sớm cũng "không có cảnh báo". Chỉ dùng trên lần đọc mà một điều kiện dương đã neo (`stateWhen` với stage/link đúng), hoặc dùng [holdsFor](#/syntax/kit-holds-for) cho "không bao giờ xuất hiện".
- **Quên `has(...)` trả về một hàm**: `has('PEND-CONF')` chưa phải boolean — phải gọi tiếp với mảng cảnh báo: `has('PEND-CONF')(alerts)`.
- **Truyền mã rời cho `expectNoAlert`**: tham số thứ hai là **mảng** — `['NO-SUPPLY']`.
- **Đọc cảnh báo trên tab Details** → đọc từ [readRowAlerts](#/syntax/kit-read-row-alerts) sau khi mở tab Alerts.
