---
id: url-search-params
title: new URLSearchParams(query) / new URL(...) — đọc và dựng tham số trên URL
cat: A
summary: URLSearchParams đọc, thêm, sửa các tham số ?key=value của URL và tự mã hóa ký tự đặc biệt; new URL tách một địa chỉ thành các phần.
related: object-entries, string-methods, template-literal, split-join
---

## Là gì

Một địa chỉ web thường mang thông tin trong phần **query string** (chuỗi truy vấn) sau dấu `?`:

```
https://app.example.test/orders?plant=P100&status=Open&page=2
                               └────────── query ──────────┘
```

Mỗi cặp `khóa=giáTrị` cách nhau bởi `&`. Tester cần đọc phần này (kiểm tra bộ lọc đã được đưa lên URL, kiểm tra request gửi đi có đúng tham số) và dựng nó (mở thẳng trang với bộ lọc sẵn).

Tự cắt chuỗi bằng `split('&')` thì dễ sai: ký tự đặc biệt (dấu cách, `&`, `/`, chữ có dấu) được **mã hóa** (encode) trên URL, ví dụ dấu cách thành `%20` hoặc `+`. **`URLSearchParams`** lo việc đó:

| Thao tác | Làm gì |
|---|---|
| `new URLSearchParams('a=1&b=2')` | đọc một query (có hoặc không có `?` đầu) |
| `new URLSearchParams({ a: '1' })` | dựng từ object |
| `p.get('a')` | giá trị (đã giải mã), hoặc **`null`** nếu không có |
| `p.getAll('a')` | mọi giá trị của khóa lặp lại |
| `p.has('a')` | có khóa không |
| `p.set('a', 'x')` / `p.append('a', 'y')` / `p.delete('a')` | sửa |
| `p.toString()` | ra lại chuỗi query (đã mã hóa) |
| `Object.fromEntries(p)` | đổi thành object |

**`new URL(địaChỉ)`** tách một địa chỉ đầy đủ: `.origin`, `.pathname`, `.searchParams` (chính là một URLSearchParams).

## Cú pháp

```ts
const params = new URLSearchParams(query);
params.get('plant');                       // string | null

const url = new URL('https://app.example.test/orders?plant=P100');
url.pathname;                              // '/orders'
url.searchParams.get('plant');             // 'P100'
url.searchParams.set('status', 'Open');
url.toString();                            // địa chỉ mới
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const params = new URLSearchParams('?plant=P100&status=In%20Transit&page=2');

console.log(params.get('plant'));       // P100
console.log(params.get('status'));      // In Transit (đã giải mã %20)
console.log(params.get('page'));        // '2' ← chuỗi, không phải số
console.log(params.get('sort'));        // null: không có
console.log(Object.fromEntries(params));
```

Dựng query an toàn, ký tự đặc biệt được mã hóa tự động:

```ts try
const params = new URLSearchParams({ search: 'A&B / C', plant: 'P100' });
params.append('status', 'Open');
params.append('status', 'Closed');      // khóa lặp lại

console.log(params.toString());         // search=A%26B+%2F+C&plant=P100&status=Open&status=Closed
console.log(params.getAll('status'));   // [ 'Open', 'Closed' ]
console.log(`/orders?${params}`);       // dùng thẳng trong template literal
```

Kiểm tra URL của một request có đúng bộ lọc:

```ts try
const requested = 'https://app.example.test/api/orders?plant=P100&status=Open&page=1';
const url = new URL(requested);

console.log(url.pathname);              // /api/orders
const expected = { plant: 'P100', status: 'Open' };
for (const [key, value] of Object.entries(expected)) {
  const actual = url.searchParams.get(key);
  console.log(key, actual === value ? 'ok' : `expected ${value}, got ${actual}`);
}
```

## Lỗi hay gặp

- **Tự cắt bằng `split('&')` và `split('=')`**: hỏng khi giá trị chứa `=` hoặc `&` đã mã hóa, và không giải mã `%20`/`+`.
- **So sánh kết quả `get` với số**: `params.get('page') === 2` là `false`; giá trị luôn là chuỗi (`Number(...)` nếu cần số).
- **Quên `null`**: `params.get('sort').trim()` lỗi khi không có khóa. Dùng `?? ''` hoặc kiểm tra `has`.
- **Ghép tay giá trị chưa mã hóa vào URL**: `` `?search=${text}` `` với `text = 'A&B'` làm URL có hai tham số. Dùng `URLSearchParams` (hoặc `encodeURIComponent(text)`).
- **`new URL('/orders')`** (không có phần gốc) → lỗi `Invalid URL`. Truyền gốc ở tham số thứ hai: `new URL('/orders', 'https://app.example.test')`.
