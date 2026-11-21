---
id: regexp-patterns
title: \s* \d+ [A-Z] (a|b) ^…$ — các ký hiệu của regex
cat: A
summary: Bảng ký hiệu regex cần thuộc: lớp ký tự, số lần lặp, neo đầu/cuối, nhóm, lựa chọn và lookahead (?!…).
related: regexp, regexp-exec, regexp-replace, new-regexp
---

## Là gì

Một [regex](#/syntax/regexp) được ghép từ các **ký hiệu** nhỏ, mỗi ký hiệu mô tả "ở vị trí này được phép có gì" và "bao nhiêu lần". Thẻ này là bảng tra cứu, kèm ví dụ chạy được cho từng nhóm. Đọc một regex giống đọc một câu: từ trái sang phải, từng ký hiệu một.

## Cú pháp

**Ký tự và lớp ký tự** (một vị trí):

| Ký hiệu | Khớp với | Ví dụ |
|---|---|---|
| `a`, `SO-` | đúng chữ đó | `/SO-/` |
| `\d` | một chữ số `0-9` | `/\d\d/` khớp `'42'` |
| `\D` | một ký tự **không** phải số | |
| `\s` | một khoảng trắng (cách, tab, xuống dòng) | |
| `\S` | một ký tự **không** phải khoảng trắng | |
| `\w` | chữ cái Latin, số hoặc `_` | |
| `.` | bất kỳ ký tự nào (trừ xuống dòng) | |
| `[ABC]` | **một** trong các ký tự A, B, C | `/[SP]O/` khớp `SO`, `PO` |
| `[A-Z]` | một chữ hoa từ A đến Z | |
| `[A-Z0-9]` | một chữ hoa hoặc số | |
| `[^0-9]` | một ký tự **không** thuộc nhóm | |
| `\.` `\(` `\/` | ký tự đặc biệt dùng như chữ thường | `/1\.5/` |

**Số lần lặp** (áp cho ký hiệu ngay **trước** nó):

| Ký hiệu | Nghĩa |
|---|---|
| `?` | 0 hoặc 1 lần (tùy chọn) |
| `*` | 0 lần trở lên |
| `+` | 1 lần trở lên |
| `{5}` | đúng 5 lần |
| `{2,4}` | từ 2 đến 4 lần |
| `{2,}` | 2 lần trở lên |

**Vị trí, nhóm, lựa chọn:**

| Ký hiệu | Nghĩa |
|---|---|
| `^` | đầu chuỗi (ngoài `[ ]`) |
| `$` | cuối chuỗi |
| `\b` | ranh giới từ |
| `(...)` | **nhóm bắt** (capture group): gom lại và nhớ phần khớp, xem [exec](#/syntax/regexp-exec) |
| `(?:...)` | nhóm không bắt (chỉ để gom) |
| `a\|b` | a **hoặc** b |
| `(?!...)` | **lookahead phủ định**: "chỗ này **không** được theo sau bởi …" |
| `(?=...)` | lookahead: "chỗ này **phải** được theo sau bởi …" |

## Ví dụ — sửa và bấm ▶ Thử ngay

Lớp ký tự và số lần lặp:

```ts try
const runStamp = /^[A-Z0-9]{8}$/;        // đúng 8 ký tự chữ hoa hoặc số
console.log(runStamp.test('K3M9Q2AB'));  // true
console.log(runStamp.test('k3m9q2ab'));  // false: chữ thường
console.log(runStamp.test('K3M9Q2A'));   // false: chỉ 7 ký tự

const qty = /^\s*\d+\s*pcs$/;            // khoảng trắng tùy ý, số, "pcs"
console.log(qty.test('12 pcs'), qty.test('  7pcs'), qty.test('x pcs'));
```

Neo `^...$`: khớp **toàn bộ** chuỗi hay chỉ **một phần**:

```ts try
const loose = /\d{4}-\d{2}-\d{2}/;
const strict = /^\d{4}-\d{2}-\d{2}$/;
const text = 'Due: 2026-03-15 (estimated)';

console.log(loose.test(text));          // true: có một ngày ở giữa
console.log(strict.test(text));         // false: chuỗi không CHỈ là một ngày
console.log(strict.test('2026-03-15')); // true
```

Lựa chọn `|` và nhóm `( )`:

```ts try
const status = /^(Open|In Transit|Delivered)$/;
console.log(['Open', 'In Transit', 'Lost', 'Opened'].map((s) => `${s}: ${status.test(s)}`));

// Không có ngoặc: ^ chỉ áp cho Open, $ chỉ áp cho Delivered → khớp cả 'Opened'
const wrong = /^Open|In Transit|Delivered$/;
console.log(wrong.test('Opened'));   // true ← sai
```

Lookahead phủ định `(?!...)`: "bắt đầu bằng `step-` nhưng **không** phải `step-0`":

```ts try
const realStep = /^step-(?!0\b)\d+/;
console.log(realStep.test('step-3 — open grid'));   // true
console.log(realStep.test('step-0 — setup'));       // false
console.log(realStep.test('step-10 — verify'));     // true

// Dòng log có "error" nhưng không phải "error: none"
const realError = /error(?!: none)/i;
console.log(realError.test('Error: timeout'), realError.test('error: none'));
```

## Lỗi hay gặp

- **Quên ngoặc quanh `|`**: `/^a|b$/` nghĩa là "`^a` hoặc `b$`", không phải "đúng a hoặc đúng b". Viết `/^(a|b)$/`.
- **`*` khi cần `+`**: `/SO-\d*/` khớp cả `'SO-'` (0 chữ số). Muốn ít nhất một số: `\d+`.
- **Quên thoát ký tự đặc biệt**: `(`, `)`, `.`, `+`, `?`, `[`, `/` cần `\` khi muốn khớp đúng ký tự đó, ví dụ `/\(SO\)/` khớp `'(SO)'`.
- **`^` bên trong `[ ]`** nghĩa là "không thuộc", khác với `^` bên ngoài nghĩa là "đầu chuỗi".
- **Dấu gạch ngang trong chữ hiển thị**: chữ trên màn hình có thể dùng dấu gạch dài `—` thay vì `-`. Regex `/ - /` sẽ không khớp `' — '`. Sao chép đúng ký tự từ dữ liệu thật.
