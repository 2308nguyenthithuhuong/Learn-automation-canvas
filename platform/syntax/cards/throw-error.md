---
id: throw-error
title: throw new Error(...) — báo lỗi và dừng lại
cat: A
summary: Tạo một lỗi có thông điệp rõ ràng và ném nó ra để dừng chương trình (hoặc làm test fail); cause gắn lỗi gốc.
related: try-catch-finally, error-instanceof, template-literal, if-else
---

## Là gì

Khi gặp một tình huống **không được phép xảy ra** (không tìm thấy hàng, số lượng âm, hết thời gian chờ), chương trình không nên âm thầm chạy tiếp với dữ liệu sai. **`throw`** ("ném") một **lỗi** (error) sẽ **dừng ngay** đoạn code đang chạy và đưa lỗi lên cho người gọi. Trong một test, lỗi không ai bắt sẽ làm **test fail**, kèm thông điệp bạn viết.

`new Error('thông điệp')` tạo một đối tượng lỗi chứa:
- `message`: thông điệp bạn viết;
- `stack`: vị trí trong code nơi lỗi được tạo (giúp tìm dòng hỏng);
- `cause` (tùy chọn): lỗi **gốc** đã dẫn tới lỗi này.

Một thông điệp tốt là một nửa của việc gỡ lỗi: nói rõ **mong đợi gì, thực tế ra sao, ở đâu**.

## Cú pháp

```ts
throw new Error('thông điệp');
throw new Error(`Không tìm thấy ${id}`);           // thông điệp có giá trị
throw new Error('thông điệp', { cause: lỗiGốc });  // gắn lỗi gốc
```

## Ví dụ — sửa và bấm ▶ Thử ngay

Ở đây ta dùng [`try / catch`](#/syntax/try-catch-finally) để *bắt* lỗi và in ra; trong test thật, lỗi sẽ làm test fail.

```ts try
function parseQuantity(text: string): number {
  const n = Number(text);
  if (Number.isNaN(n)) {
    throw new Error(`Quantity is not a number: "${text}"`);
  }
  return n;
}

console.log(parseQuantity('12'));     // 12
try {
  parseQuantity('12 pcs');
  console.log('this line never runs');
} catch (error) {
  console.log('Caught:', (error as Error).message);
}
```

Thông điệp tốt và thông điệp tồi:

```ts try
const id = 'SO-9';
const rows = ['SO-1', 'SO-2'];

const bad = new Error('Error');
const good = new Error(`Row ${id} not found; visible rows: ${rows.join(', ')}`);

console.log(bad.message);
console.log(good.message);
```

Gắn lỗi gốc bằng `cause`, để không mất thông tin khi "bọc" lỗi:

```ts try
function readConfig(text: string) {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error('Config file is not valid JSON', { cause: error });
  }
}

try {
  readConfig('{ broken');
} catch (error) {
  const e = error as Error;
  console.log(e.message);                       // lỗi mới, dễ hiểu
  console.log('cause:', (e.cause as Error).message);  // lỗi gốc vẫn còn
}
```

## Lỗi hay gặp

- **Ném một chuỗi**: `throw 'not found'` chạy được nhưng mất `stack` (không biết lỗi ở dòng nào). Luôn `throw new Error(...)`.
- **Quên chữ `throw`**: `new Error('x');` chỉ tạo đối tượng lỗi rồi bỏ đi, chương trình chạy tiếp như không có gì.
- **Thông điệp mơ hồ** ("Error", "failed"): người đọc báo cáo không biết gì. Ghi giá trị mong đợi và thực tế.
- **Viết code sau `throw` trong cùng khối**: không bao giờ chạy.
- **Bắt lỗi rồi nuốt mất** (`catch {}` trống): test "xanh" dù có lỗi. Nếu bắt, hãy xử lý hoặc ném lại.
