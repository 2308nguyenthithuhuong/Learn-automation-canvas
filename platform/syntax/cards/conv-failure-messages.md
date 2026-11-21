---
id: conv-failure-messages
title: Quy ước — mọi thông báo lỗi nêu NGUYÊN NHÂN, không chỉ triệu chứng
cat: C
summary: Mỗi expect, expect.poll và throw new Error mang một message nói điều gì đã không xảy ra và vì sao, có kèm giá trị thật; thông báo tốt làm cho việc phân loại lỗi tự động khả thi.
related: pw-expect-message, throw-error, template-literal, conv-triage-buckets, pw-reading-errors, kit-row-detail-value
---

## Là gì

Khi một test fail lúc 3 giờ sáng, người đọc báo cáo chỉ có **dòng đầu của lỗi** và một ảnh chụp. So sánh:

| Thông báo | Người đọc hiểu được gì |
|---|---|
| `expect(received).toBe(expected) — Expected: "In Transit", Received: "Order Confirmed"` | một giá trị nào đó sai. Giá trị gì? Của đơn nào? |
| `SO-10004 should be In Transit after the goods issue on PO-20003 — Expected: "In Transit" …` | đơn nào, bước nào, điều gì đã không xảy ra |
| `Error: timeout` | không gì cả |
| `the grid never finished loading` | app treo ở màn hình grid (nhóm `app-stall`) |

Quy ước:

1. **Mọi** `expect(value, message)` có message ([pw-expect-message](#/syntax/pw-expect-message)); `expect.poll(fn, { message })` cũng vậy.
2. Message mô tả **điều mong đợi đã không xảy ra**, với đối tượng cụ thể: "the details panel never named a row", "SO-10004 still carries NO-SUPPLY".
3. `throw new Error(...)` kèm **thứ đã thấy** để người đọc khỏi phải chạy lại: "no "Customer" field on the panel. It carries: Active Stage, Quantity…".
4. Dùng các cụm từ ổn định (*never finished loading*, *never rendered*, *session is not valid*, *produced nothing*): bộ phân loại ([conv-triage-buckets](#/syntax/conv-triage-buckets)) dựa vào chúng.

## Cú pháp

```ts
expect(actual, `<subject> should <expectation> — <context>`).toBe(expected);
await expect(locator, '<what never happened>').toBeVisible();
await expect.poll(fn, { message: '<what never happened>', timeout }).toBe(x);
throw new Error(`<what is missing> — <what was there instead>: ${JSON.stringify(seen)}`);
```

## Ví dụ

```ts
expect(state.values['Active Stage'], `${SO} should be In Transit after the goods issue on ${PO}`).toBe('In Transit');

await expect(page.locator('#toast-container'), 'the action never reported completion').toContainText(/has been applied/);

const offered = await options.allInnerTexts();
if (!offered.includes(name)) throw new Error(`Role "${name}" is not available. Offered: ${offered.join(', ')}`);
```

Tự kiểm tra một message (chạy được):

```ts try
function reviewMessage(message: string): string[] {
  const issues: string[] = [];
  if (message.trim().length < 15) issues.push('too short to name a cause');
  if (/^(failed|error|timeout|wrong|not ok)$/i.test(message.trim())) issues.push('a symptom, not a cause');
  if (!/[A-Z]{2}-\d+|grid|panel|filter|column|toast|role|dialog|alert|feed|stage/i.test(message)) issues.push('names no subject');
  return issues;
}
for (const m of ['failed', 'value is wrong', 'SO-10004 should be In Transit after the goods issue', 'the grid never finished loading']) {
  console.log(JSON.stringify(m), '→', reviewMessage(m).join('; ') || 'ok');
}
```

## Lỗi hay gặp

- **Không có message** → báo cáo chỉ có `Expected/Received`, không biết của cái gì.
- **Message nói điều hiển nhiên** ("value should equal expected") → không thêm thông tin. Nói về **nghiệp vụ**.
- **Message nói sai nguyên nhân** ("the API is down" khi thật ra chỉ là grid rỗng) → dẫn người đọc đi sai hướng. Chỉ nói điều bạn biết chắc.
- **Ném `Error` không kèm giá trị đã thấy** → người đọc phải chạy lại để biết panel chứa gì.
- **Viết message tiếng Việt có dấu trong bộ test dùng chung** → bộ phân loại dựa trên cụm tiếng Anh ổn định. Giữ message bằng tiếng Anh như code.
