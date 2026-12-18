// Generated from server/explain.ts (same wording as the local platform). Regenerate rather than edit.
/**
 * Turn a raw Playwright / TypeScript error into: a category, a Vietnamese explanation and a hint.
 * Modelled on a real suite's failure triage: the point is to say WHERE and WHY, not just "failed".
 * The original English message is always kept next to it — learners must learn to read it.
 */
const ANSI = /\u001b\[[0-9;]*m/g;
export const stripAnsi = (text) => text.replace(ANSI, '');
/** The locator Playwright was waiting for, if the message names one. */
function waitedFor(message) {
    return /waiting for ((?:locator|getBy\w+|page\.\w+)\([\s\S]*?\))(?:\n|$)/.exec(message)?.[1]?.split('\n')[0];
}
function expectedReceived(message) {
    const expected = /Expected(?: pattern| string| substring| value)?: (.*)/.exec(message)?.[1];
    const received = /Received(?: string| value)?: (.*)/.exec(message)?.[1];
    if (!expected && !received)
        return '';
    return ` Mong đợi: ${expected ?? '?'} — thực tế: ${received ?? '?'}.`;
}
export function explainRuntime(raw) {
    const message = stripAnsi(raw);
    const locator = waitedFor(message);
    if (/strict mode violation/i.test(message)) {
        const count = /resolved to (\d+) elements/.exec(message)?.[1];
        return {
            category: 'strict-mode',
            label: 'Locator khớp nhiều phần tử',
            vi: `Locator khớp ${count ?? 'nhiều'} phần tử, trong khi lệnh này cần đúng 1. Playwright không tự chọn hộ (strict mode).`,
            hint: 'Thu hẹp locator: thêm `exact: true`, dùng regex có neo `^…$`, `.filter({ has / hasText })`, hoặc tìm bên trong một container (scope). Tránh `.first()` nếu không chắc phần tử nào mới đúng.',
        };
    }
    if (/intercepts pointer events/i.test(message)) {
        return {
            category: 'covered',
            label: 'Phần tử bị che',
            vi: 'Phần tử đã tìm thấy và hiển thị, nhưng một phần tử khác (popover, tooltip, lớp phủ của dialog…) đang nằm đè lên nên không nhận được click.',
            hint: 'Đọc dòng "… intercepts pointer events" để biết phần tử nào che. Đóng nó, hoặc đưa chuột ra chỗ khác (`page.mouse.move`) trước khi click.',
        };
    }
    if (/not attached to the DOM|element was detached/i.test(message)) {
        return {
            category: 'detached',
            label: 'Phần tử bị render lại',
            vi: 'Phần tử đã bị gỡ khỏi trang và thay bằng một phần tử mới đúng lúc lệnh đang chạy. App đang render lại vùng đó.',
            hint: 'Đặt cả bước "tìm + thao tác" vào trong `expect(async () => { … }).toPass()` để mỗi lần thử tìm lại phần tử mới.',
        };
    }
    if (/element is not editable|element is disabled|element is not enabled/i.test(message)) {
        return {
            category: 'disabled',
            label: 'Phần tử không thao tác được',
            vi: 'Phần tử có trên trang nhưng đang bị disable hoặc chỉ đọc, nên Playwright chờ tới hết thời gian mà không thao tác được.',
            hint: 'Kiểm tra trước bằng `isEditable()` / `isEnabled()`, hoặc chờ điều kiện khiến nó được bật (ví dụ: điền đủ form để nút Save bật).',
        };
    }
    if (/Test timeout of \d+ms exceeded/.test(message)) {
        return {
            category: 'test-timeout',
            label: 'Cả test quá thời gian',
            vi: 'Tổng thời gian của test vượt giới hạn. Thường là một lệnh chờ bên trong (retry, poll, hoặc đợi phần tử) chờ quá lâu.',
            hint: 'Xem bước (step) cuối cùng chưa xong trong danh sách. Hoặc rút ngắn các lần chờ, hoặc tăng `test.setTimeout(...)` cho lớn hơn tổng các lần chờ bên trong.',
        };
    }
    if (/toPass/.test(message) && /Timeout/.test(message)) {
        return {
            category: 'retry-timeout',
            label: 'Khối retry hết thời gian',
            vi: 'Khối `toPass` đã thử lại nhiều lần nhưng tới hết thời gian vẫn chưa lần nào thành công. Lỗi bên dưới là lỗi của lần thử cuối.',
            hint: 'Đọc lỗi của lần thử cuối (phần "Error:" bên trong) để biết điều kiện nào chưa đạt.',
        };
    }
    if (/expect\.poll|Expected:.*\n[\s\S]*Call Log:[\s\S]*poll/i.test(message) || /\.poll\(/.test(message)) {
        return {
            category: 'poll-timeout',
            label: 'Giá trị không bao giờ đạt',
            vi: `\`expect.poll\` đọc giá trị nhiều lần nhưng tới hết thời gian vẫn chưa đạt.${expectedReceived(message)}`,
            hint: 'Có thể giá trị đến chậm hơn thời gian chờ, hoặc đang đọc nhầm chỗ. Giá trị "Received" là lần đọc cuối cùng.',
        };
    }
    if (/expect\(.*\)\.(not\.)?to\w+/.test(message) && /Timeout|timed out|waiting for/i.test(message)) {
        return {
            category: 'assertion-timeout',
            label: 'Assertion chờ hết thời gian',
            vi: `Web-first assertion đã tự chờ và thử lại tới hết thời gian, nhưng điều kiện vẫn không đúng.${expectedReceived(message)}${locator ? ` Locator: ${locator}.` : ''}`,
            hint: /element\(s\) not found|<element\(s\) not found>/.test(message)
                ? 'Locator không khớp phần tử nào. Mở screenshot để xem trang lúc đó, kiểm tra lại selector, tên role và chữ.'
                : 'Phần tử có, nhưng trạng thái hoặc nội dung chưa đúng. So sánh "Expected" với "Received".',
        };
    }
    if ((/Expected/.test(message) && /Received/.test(message)) || /expect\(received\)\.(not\.)?to\w+\(/.test(message)) {
        return {
            category: 'assertion',
            label: 'Kết quả không như mong đợi',
            vi: `Giá trị kiểm tra không khớp.${expectedReceived(message)}`,
            hint: 'Đây là assertion so sánh giá trị (không tự chờ). Nếu giá trị thay đổi theo thời gian, dùng web-first assertion hoặc `expect.poll`.',
        };
    }
    if (/Timeout \d+ms exceeded/.test(message) && locator) {
        return {
            category: 'locator-timeout',
            label: 'Không tìm thấy phần tử (hoặc chưa sẵn sàng)',
            vi: `Playwright chờ ${locator} cho tới hết thời gian mà không thao tác được.`,
            hint: 'Kiểm tra: selector có đúng không (xem screenshot)? Phần tử có bị ẩn không? Có cần thao tác khác trước để nó xuất hiện không?',
        };
    }
    if (/Timeout \d+ms exceeded/.test(message)) {
        return {
            category: 'timeout',
            label: 'Hết thời gian chờ',
            vi: 'Một lệnh chờ tới hết thời gian mà điều kiện chưa xảy ra.',
            hint: 'Xem dòng code bị đánh dấu và screenshot lúc fail.',
        };
    }
    if (/Target page, context or browser has been closed/.test(message)) {
        return {
            category: 'closed',
            label: 'Trình duyệt đóng trước khi lệnh xong',
            vi: 'Một lệnh vẫn đang chạy thì test đã kết thúc và trình duyệt bị đóng.',
            hint: 'Gần như luôn do quên `await` trước một lệnh Playwright. Tìm lệnh không có `await` ở gần dòng bị đánh dấu.',
        };
    }
    if (/net::ERR_|Navigation failed|page\.goto/.test(message)) {
        return {
            category: 'navigation',
            label: 'Không mở được trang',
            vi: 'Lệnh điều hướng không thành công.',
            hint: 'Dùng đường dẫn tương đối (`page.goto(\'/\')`) để đi theo `baseURL` của project.',
        };
    }
    if (/TypeError|ReferenceError|is not a function|Cannot read propert|is not defined/.test(message)) {
        return {
            category: 'runtime',
            label: 'Lỗi JavaScript lúc chạy',
            vi: 'Code gọi một thứ không tồn tại: biến chưa khai báo, hàm sai tên, hoặc đọc thuộc tính của `undefined`.',
            hint: 'Đọc tên trong thông báo lỗi và dòng code bị đánh dấu. Lỗi kiểu này TypeScript thường bắt trước được nếu khai báo đúng type.',
        };
    }
    if (/^Error: /m.test(message)) {
        return {
            category: 'thrown',
            label: 'Lỗi do code ném ra',
            vi: 'Code (của bạn hoặc của helper) đã chủ động `throw new Error(...)`. Thông điệp lỗi chính là lý do.',
            hint: 'Đọc thông điệp: một helper tốt luôn nói rõ điều gì không đúng.',
        };
    }
    return {
        category: 'unknown',
        label: 'Lỗi chưa phân loại',
        vi: 'Hệ thống chưa nhận ra kiểu lỗi này. Hãy đọc thông báo gốc bên dưới.',
        hint: 'Mở screenshot và log để xem trang lúc fail.',
    };
}
const TS_HINTS = {
    TS1005: 'Thiếu một ký tự bắt buộc (dấu `)`, `}`, `;` hoặc `,`).',
    TS1128: 'Cú pháp không hợp lệ ở đây. Kiểm tra dấu ngoặc của dòng trước.',
    TS1308: '`await` chỉ dùng được bên trong hàm `async`.',
    TS2304: 'Không tìm thấy tên này. Có thể gõ sai, hoặc chưa import / khai báo.',
    TS2305: 'Module không export tên này. Kiểm tra tên trong dòng import.',
    TS2307: 'Không tìm thấy module. Kiểm tra đường dẫn hoặc alias (@fixtures, @utils/…).',
    TS2322: 'Giá trị không đúng kiểu đã khai báo.',
    TS2339: 'Thuộc tính hoặc phương thức này không tồn tại trên kiểu đó.',
    TS2345: 'Tham số truyền vào không đúng kiểu hàm yêu cầu.',
    TS2349: 'Thứ bạn gọi như hàm thì không phải là hàm.',
    TS2554: 'Số lượng tham số không đúng.',
    TS2588: 'Không gán lại được biến khai báo bằng `const`. Dùng `let` nếu cần thay đổi.',
    TS2551: 'Tên này không tồn tại. TypeScript có gợi ý một tên gần giống ở cuối thông báo.',
    TS7006: 'Tham số chưa có kiểu, nên TypeScript ngầm hiểu là `any`, điều mà strict mode không cho phép. Hãy thêm kiểu.',
    TS18048: 'Giá trị có thể là `undefined`. Kiểm tra trước, hoặc dùng `?.` / `??`.',
    TS2367: 'So sánh này luôn sai vì hai kiểu không bao giờ bằng nhau.',
};
export function explainTypeScript(code, message) {
    return {
        category: 'compile',
        label: 'Lỗi TypeScript (chưa chạy test)',
        vi: TS_HINTS[code] ?? 'TypeScript báo lỗi ở dòng này.',
        hint: 'Sửa lỗi biên dịch trước. Test chỉ chạy khi code hợp lệ. Thông báo gốc: ' + message,
    };
}
/** A best-effort "you probably forgot `await`" detector, reported as a warning rather than a failure. */
export function missingAwaitWarnings(code) {
    const out = [];
    const lines = code.split('\n');
    const asyncCall = /\b(?:page|locator|\w+)\.(goto|click|dblclick|fill|press|pressSequentially|check|uncheck|hover|selectOption|screenshot|waitFor\w*|reload)\(/;
    const webFirst = /\bexpect\s*\([^;]*\)\s*\.(?:not\.)?(toBeVisible|toBeHidden|toBeEnabled|toBeDisabled|toBeChecked|toBeAttached|toBeEditable|toHaveCount|toHaveText|toContainText|toHaveValue|toHaveURL|toHaveTitle|toHaveClass|toHaveAttribute|toPass)\(/;
    lines.forEach((text, i) => {
        const line = text.replace(/\/\/.*$/, '');
        if (!(asyncCall.test(line) || webFirst.test(line) || /\bexpect\.poll\(/.test(line)))
            return;
        if (/\b(await|return)\b/.test(line) || /^\s*\./.test(line) || /=>\s*[^{]/.test(line))
            return;
        const previous = (lines[i - 1] ?? '').trim();
        if (/\b(await|return)\b/.test(previous) && !/;\s*$/.test(previous))
            return;
        if (/\b(const|let)\s+\w+\s*=\s*page\.(locator|getBy)/.test(line))
            return;
        if (/\.(locator|getBy\w+|filter|first|last|nth)\(/.test(line) && !asyncCall.test(line) && !webFirst.test(line))
            return;
        out.push({ line: i + 1, vi: 'Có thể thiếu `await` ở dòng này. Lệnh Playwright trả về Promise, không `await` thì test chạy tiếp trước khi lệnh xong.' });
    });
    return out;
}

export const explain = { runtime: explainRuntime, typescript: explainTypeScript };
