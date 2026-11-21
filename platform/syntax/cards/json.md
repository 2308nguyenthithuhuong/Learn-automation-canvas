---
id: json
title: JSON.parse / JSON.stringify — chuyển giữa chữ JSON và object
cat: A
summary: JSON.stringify biến object thành chuỗi JSON (để ghi file, in log, so sánh); JSON.parse đọc chuỗi JSON thành object (kết quả là any: hãy kiểm tra).
related: node-fs, object-literal, ts-type-guard, split-join, try-catch-finally
---

## Là gì

**JSON** (JavaScript Object Notation) là định dạng **văn bản** để lưu và trao đổi dữ liệu, trông gần giống object của JavaScript:

```json
{ "id": "SO-1", "quantity": 12, "alerts": ["LATE"], "note": null }
```

Nó có mặt ở khắp nơi: dữ liệu API trả về, file cấu hình, file kết quả của test, trạng thái đăng nhập được lưu lại. Hai hàm chuyển đổi:

| Hàm | Chiều | Dùng để |
|---|---|---|
| `JSON.stringify(giáTrị)` | object → **chuỗi** | ghi ra file, in log dễ đọc, so sánh nội dung hai object |
| `JSON.stringify(giáTrị, null, 2)` | như trên, **thụt lề 2 dấu cách** | file/log cho người đọc |
| `JSON.parse(chuỗi)` | **chuỗi** → object | đọc file, đọc phản hồi |

Quy tắc của định dạng JSON (chặt hơn object JavaScript): khóa **luôn** trong nháy kép `"`, chuỗi dùng nháy kép, **không** có dấu phẩy thừa ở cuối, không có ghi chú, không có `undefined` hay hàm.

`JSON.parse` trả về kiểu `any`: TypeScript không biết bên trong có gì. Hãy gán vào `unknown` và kiểm tra bằng [type guard](#/syntax/ts-type-guard), hoặc ít nhất ghi rõ kiểu mong đợi. Chuỗi không hợp lệ làm `JSON.parse` **ném lỗi** `SyntaxError`.

## Cú pháp

```ts
const text = JSON.stringify(obj);            // một dòng
const pretty = JSON.stringify(obj, null, 2); // nhiều dòng, thụt lề
const data: unknown = JSON.parse(text);      // đọc lại
const config = JSON.parse(text) as AppConfig;   // ép kiểu: chỉ khi nguồn đáng tin
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const order = { id: 'SO-1', quantity: 12, alerts: ['LATE'], note: null };

const oneLine = JSON.stringify(order);
console.log(oneLine);                      // {"id":"SO-1","quantity":12,...}
console.log(JSON.stringify(order, null, 2));

const back = JSON.parse(oneLine);
console.log(back.alerts[0], typeof back.quantity);   // LATE number
```

Những gì bị mất hoặc biến đổi khi stringify:

```ts try
const tricky = {
  missing: undefined,          // bị bỏ hẳn
  fn: () => 1,                 // bị bỏ hẳn
  when: new Date(0),           // thành chuỗi ISO
  stock: new Map([['P100', 5]]),   // thành {} ← mất dữ liệu
};
console.log(JSON.stringify(tricky));
console.log(JSON.stringify(Object.fromEntries(tricky.stock)));   // {"P100":5}
```

Chuỗi không hợp lệ ném lỗi: bắt và báo rõ:

```ts try
function parseConfig(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`Config is not valid JSON: ${(error as Error).message}`);
  }
}

console.log(parseConfig('{"user":"learner","retries":3}'));
for (const bad of ["{'user':'x'}", '{"a":1,}', '']) {
  try { parseConfig(bad); } catch (e) { console.log((e as Error).message); }
}
```

Đọc dữ liệu nhiều dòng: mỗi dòng một JSON (dạng "JSON Lines"):

```ts try
const text = '{"id":"SO-1","ok":true}\n{"id":"SO-2","ok":false}\n';
const records = text.split('\n').filter(Boolean).map((line) => JSON.parse(line) as { id: string; ok: boolean });
console.log(records.filter((r) => !r.ok).map((r) => r.id));   // [ 'SO-2' ]
```

## Lỗi hay gặp

- **Parse một thứ đã là object**: `JSON.parse(order)` khi `order` đã là object → lỗi `"[object Object]" is not valid JSON`. Chỉ parse **chuỗi**.
- **Viết JSON bằng nháy đơn hoặc có dấu phẩy cuối**: không hợp lệ.
- **Tin kết quả `JSON.parse`** mà không kiểm tra: một trường đổi tên ở phía API làm test đọc ra `undefined` ở chỗ xa. Kiểm tra các trường quan trọng ngay sau khi parse.
- **So sánh object bằng stringify khi thứ tự khóa khác nhau**: `{"a":1,"b":2}` khác `{"b":2,"a":1}` dưới dạng chuỗi. Chỉ dùng cách này khi thứ tự khóa ổn định.
- **Stringify một `Map`/`Set`**: ra `{}`. Đổi sang object/mảng trước.
