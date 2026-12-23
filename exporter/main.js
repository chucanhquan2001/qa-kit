// Trang xuất tài liệu Word, chạy hoàn toàn trong trình duyệt. Sửa file này rồi chạy build.sh.
import {
  AlignmentType, BorderStyle, Document, ExternalHyperlink, Footer, Header, HeadingLevel, ImageRun,
  LevelFormat, Packer, PageBreak, PageNumber, PageOrientation, Paragraph, ShadingType, Table,
  TableCell, TableLayoutType, TableOfContents, TableRow, TextRun, VerticalAlign, WidthType,
} from 'docx';
import JSZip from 'jszip';
import { marked } from 'marked';
import YAML from 'yaml';

const STATUS = {
  pass: { label: 'Đạt', color: '1E7B34', fill: 'E3F4E7' },
  fail: { label: 'Không đạt', color: 'B42318', fill: 'FDE8E6' },
  blocked: { label: 'Bị chặn', color: '9A5B00', fill: 'FFF1D6' },
  not_run: { label: 'Chưa chạy', color: '555555', fill: 'EEEEEE' },
};
const PRIORITIES = ['Cao', 'Trung bình', 'Thấp'];
const SEVERITIES = ['Nghiêm trọng', 'Cao', 'Trung bình', 'Thấp'];
const PORTRAIT = 9638; // A4, lề trái phải 2cm (DXA)
const LANDSCAPE = 14570;

// ---------- Thư mục người dùng chọn ----------
let files = new Map(); // đường dẫn tính từ thư mục chứa project.yaml → Uint8Array
const join = (...parts) => {
  const out = [];
  for (const part of parts.join('/').split('/')) {
    if (part === '..') out.pop();
    else if (part && part !== '.') out.push(part);
  }
  return out.join('/');
};
const dirname = (file) => file.split('/').slice(0, -1).join('/');
const readText = (file) => {
  if (!files.has(file)) throw new Error(`Không tìm thấy file: ${file}`);
  return new TextDecoder().decode(files.get(file)).replaceAll('\r\n', '\n');
};

// ---------- Đọc và kiểm tra dữ liệu ----------
let errors = [];
const fail = (msg) => errors.push(msg);
const text = (v) => (v === undefined || v === null ? '' : String(v).trim());
const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);

const readYaml = (file) => parseYaml(readText(file));

/** `{ change: a, b }` thiếu ngoặc kép bị YAML hiểu "b" là một khóa → mất chữ mà không báo. */
function parseYaml(source) {
  // Schema 'failsafe' giữ mọi giá trị là chuỗi: ngày, "1.0" không bị đổi kiểu.
  const data = YAML.parse(source, { schema: 'failsafe' }) ?? {};
  const visit = (node) => {
    if (!node || typeof node !== 'object') return;
    for (const [key, value] of Object.entries(node)) {
      if (!Array.isArray(node) && !/^[\w-]+$/.test(key)) fail(`Khóa lạ "${key}": chuỗi có dấu phẩy hoặc hai chấm phải đặt trong ngoặc kép`);
      visit(value);
    }
  };
  visit(data);
  return data;
}

function checkCases(data) {
  for (const key of ['feature', 'title', 'version', 'status']) {
    if (!text(data[key])) fail(`Bộ test case thiếu "${key}"`);
  }
  if (data.status === 'approved' && !(text(data.approved_by) && text(data.approved_at))) {
    fail('status là approved nhưng thiếu approved_by hoặc approved_at');
  }
  const ids = new Set();
  for (const c of list(data.cases)) {
    const id = text(c.id) || '(thiếu id)';
    if (ids.has(id)) fail(`Trùng mã test case: ${id}`);
    ids.add(id);
    for (const key of ['title', 'group', 'priority', 'source']) {
      if (!text(c[key])) fail(`${id}: thiếu "${key}"`);
    }
    if (!PRIORITIES.includes(text(c.priority))) fail(`${id}: priority phải là ${PRIORITIES.join(' / ')}`);
    if (list(c.steps).length === 0) fail(`${id}: chưa có bước nào`);
    if (list(c.expected).length === 0) fail(`${id}: chưa có kết quả mong đợi`);
  }
  if (ids.size === 0) fail('Bộ test case chưa có case nào');
  return ids;
}

function checkRun(run, ids, runDir) {
  for (const key of ['run_id', 'date', 'environment', 'tester']) {
    if (!text(run[key])) fail(`Lần chạy thiếu "${key}"`);
  }
  const defectIds = new Set(list(run.defects).map((d) => text(d.id)));
  const evidence = (owner, items) => {
    for (const e of list(items)) {
      if (!text(e.file)) fail(`${owner}: ảnh thiếu "file"`);
      else if (!files.has(join(runDir, text(e.file)))) fail(`${owner}: không thấy ảnh ${e.file}`);
    }
  };
  const seen = new Set();
  for (const r of list(run.results)) {
    const id = text(r.case);
    if (!ids.has(id)) fail(`Kết quả của case không tồn tại: ${id}`);
    if (seen.has(id)) fail(`Case ${id} có hai kết quả`);
    seen.add(id);
    if (!STATUS[r.status]) fail(`${id}: status phải là ${Object.keys(STATUS).join(' / ')}`);
    if (r.status === 'pass' && list(r.evidence).length === 0) fail(`${id}: ghi pass nhưng không có ảnh bằng chứng`);
    if (r.status === 'fail' && list(r.defects).length === 0) fail(`${id}: ghi fail nhưng không gắn mã lỗi`);
    if (['blocked', 'not_run'].includes(r.status) && !text(r.note)) fail(`${id}: ${r.status} phải ghi lý do ở "note"`);
    for (const d of list(r.defects)) if (!defectIds.has(text(d))) fail(`${id}: mã lỗi ${d} chưa được mô tả ở "defects"`);
    evidence(id, r.evidence);
  }
  for (const d of list(run.defects)) {
    for (const key of ['id', 'case', 'title', 'severity', 'actual', 'expected']) {
      if (!text(d[key])) fail(`Lỗi ${text(d.id) || '(thiếu id)'}: thiếu "${key}"`);
    }
    if (!SEVERITIES.includes(text(d.severity))) fail(`Lỗi ${d.id}: severity phải là ${SEVERITIES.join(' / ')}`);
    evidence(`Lỗi ${d.id}`, d.evidence);
  }
}

class DataError extends Error {}
function stopIfErrors() {
  if (errors.length > 0) throw new DataError(errors.join('\n'));
}

// ---------- Khối dựng tài liệu ----------
let theme;
const run = (value, opts = {}) => new TextRun({ text: text(value), ...opts });
const para = (value, opts = {}, runOpts = {}) =>
  new Paragraph({ spacing: { after: 100 }, ...opts, children: Array.isArray(value) ? value : [run(value, runOpts)] });
let outline = []; // tiêu đề cấp 1–2 theo thứ tự, để điền sẵn mục lục
const noteHeading = (title, level) => { if (level <= 2) outline.push({ title, level }); };
const heading = (value, level = 1) => {
  noteHeading(text(value), level);
  return new Paragraph({ heading: HeadingLevel[`HEADING_${level}`], children: [run(value)] });
};
const bullet = (value, level = 0) =>
  para(value, { numbering: { reference: 'bullets', level }, spacing: { after: 60 } });
const border = { style: BorderStyle.SINGLE, size: 4, color: 'BFBFBF' };
const borders = { top: border, bottom: border, left: border, right: border };

function cell(value, width, o = {}) {
  const items = Array.isArray(value) ? value : [value];
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    borders,
    verticalAlign: o.header ? VerticalAlign.CENTER : VerticalAlign.TOP,
    margins: { top: 70, bottom: 70, left: 100, right: 100 },
    shading: o.fill ? { type: ShadingType.CLEAR, color: 'auto', fill: o.fill } : undefined,
    children: (items.length > 0 ? items : ['']).map((item) =>
      item instanceof Paragraph
        ? item
        : new Paragraph({
          alignment: o.align,
          spacing: { after: items.length > 1 ? 40 : 0 },
          children: item?.runs ?? [run(item, { bold: o.bold || o.header, color: o.color, size: o.size ?? 20 })],
        })),
  });
}

/** rows: mảng dòng; mỗi ô là chuỗi, mảng (nhiều đoạn) hoặc { value, ...style }. */
function table(headers, rows, ratios, total = PORTRAIT) {
  const sum = ratios.reduce((a, b) => a + b, 0);
  const widths = ratios.map((r) => Math.floor((r / sum) * total));
  widths[widths.length - 1] += total - widths.reduce((a, b) => a + b, 0);
  const toCell = (c, i) =>
    c && typeof c === 'object' && !Array.isArray(c) && 'value' in c
      ? cell(c.value, widths[i], c)
      : cell(c, widths[i]);
  return new Table({
    width: { size: total, type: WidthType.DXA },
    columnWidths: widths,
    layout: TableLayoutType.FIXED,
    rows: [
      ...(headers
        ? [new TableRow({
          tableHeader: true,
          cantSplit: true,
          children: headers.map((h, i) => cell(h, widths[i], { header: true, fill: theme.color, color: 'FFFFFF' })),
        })]
        : []),
      ...rows.map((r) => new TableRow({ cantSplit: true, children: r.map(toCell) })),
    ],
  });
}
const label = (value) => ({ value, bold: true, fill: 'F3F4F6' });
const keyValue = (rows) => table(null, rows.map(([k, v]) => [label(k), v]), [28, 72]);
const gap = () => new Paragraph({ spacing: { after: 120 }, children: [] });
const statusCell = (key) => ({ value: STATUS[key].label, bold: true, color: STATUS[key].color, fill: STATUS[key].fill, align: AlignmentType.CENTER });
const signTable = (roles) => [
  table(roles, [roles.map(() => ['(Ký, ghi rõ họ tên)', '', '', '', 'Ngày:'])], roles.map(() => 1)),
];

function imageSize(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length > 24 && view.getUint32(0) === 0x89504e47) {
    return { type: 'png', width: view.getUint32(16), height: view.getUint32(20) };
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    for (let i = 2; i < bytes.length - 9;) {
      if (bytes[i] !== 0xff) { i++; continue; }
      const marker = bytes[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { type: 'jpg', height: view.getUint16(i + 5), width: view.getUint16(i + 7) };
      }
      i += 2 + view.getUint16(i + 2);
    }
  }
  throw new Error('Ảnh phải là PNG hoặc JPG');
}

let figure = 0;
function image(file, caption, max = { width: 600, height: 400 }) {
  const data = files.get(file);
  if (!data) throw new Error(`Không tìm thấy ảnh: ${file}`);
  const size = imageSize(data);
  const scale = Math.min(max.width / size.width, max.height / size.height, 1);
  figure += 1;
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 120, after: 60 },
      children: [new ImageRun({
        type: size.type, data,
        transformation: { width: Math.round(size.width * scale), height: Math.round(size.height * scale) },
        altText: { name: `Hình ${figure}`, title: text(caption), description: text(caption) },
      })],
    }),
    para([run(`Hình ${figure}. ${text(caption)}`, { italics: true, size: 20, color: '555555' })], { alignment: AlignmentType.CENTER, spacing: { after: 200 } }),
  ];
}

function cover(kind, title, meta, project) {
  const logo = text(project.document?.logo) && join(project.document.logo);
  const out = [];
  if (logo && files.has(logo)) {
    const data = files.get(logo);
    const s = imageSize(data);
    const k = Math.min(180 / s.width, 80 / s.height);
    out.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({ type: s.type, data, transformation: { width: Math.round(s.width * k), height: Math.round(s.height * k) }, altText: { name: 'Logo', title: 'Logo', description: 'Logo' } })] }));
  }
  const center = (v, r, spacing) => para([run(v, r)], { alignment: AlignmentType.CENTER, spacing });
  out.push(
    center(theme.company, { bold: true, size: 26 }, { before: logo ? 120 : 600, after: 60 }),
    center(theme.department, { size: 24, color: '555555' }, { after: 1800 }),
    center(kind.toLocaleUpperCase('vi'), { bold: true, size: 40, color: theme.color }, { after: 200 }),
    center(title, { bold: true, size: 32 }, { after: 1400 }),
    keyValue(meta),
    new Paragraph({ children: [new PageBreak()] }),
  );
  return out;
}

const TOC = Symbol('toc');
const toc = () => [
  para('MỤC LỤC', { spacing: { after: 160 } }, { bold: true, size: 28, color: theme.color }),
  TOC, // dựng ở save(), khi đã biết đủ tiêu đề
  new Paragraph({ children: [new PageBreak()] }),
];

function pageProps(landscape) {
  return {
    page: {
      size: { width: 11906, height: 16838, orientation: landscape ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT },
      margin: { top: 1134, bottom: 1134, left: 1134, right: 1134, header: 567, footer: 567 },
    },
  };
}

async function save(name, title, code, sections) {
  const line = (pos) => ({ [pos]: { style: BorderStyle.SINGLE, size: 6, color: theme.color, space: 4 } });
  const h = (size, before, after, color) => ({
    run: { font: theme.font, size, bold: true, color }, paragraph: { spacing: { before, after }, keepNext: true },
  });
  const frame = {
    headers: { default: new Header({ children: [para([run([theme.company, code].filter(Boolean).join('  |  '), { size: 18, color: '555555' })], { border: line('bottom') })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ border: line('top'), alignment: AlignmentType.CENTER, children: [
      new TextRun({ size: 18, color: '555555', children: [`${title}  |  Trang `, PageNumber.CURRENT, ' / ', PageNumber.TOTAL_PAGES] })] })] }) },
  };
  const doc = new Document({
    creator: theme.department || theme.company, title,
    features: { updateFields: true },
    styles: { default: {
      document: { run: { font: theme.font, size: 24 } },
      heading1: h(30, 360, 160, theme.color), heading2: h(26, 260, 120, '1F2937'), heading3: h(24, 200, 100, '1F2937'),
    } },
    numbering: { config: [
      { reference: 'bullets', levels: [0, 1, 2].map((level) => ({ level, format: LevelFormat.BULLET, text: ['•', '–', '▪'][level], alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 500 * (level + 1), hanging: 260 } } } })) },
      { reference: 'numbers', levels: [0, 1, 2].map((level) => ({ level, format: LevelFormat.DECIMAL, text: `%${level + 1}.`, alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 500 * (level + 1), hanging: 360 } } } })) },
    ] },
    sections: sections.map((s) => ({ ...frame, properties: pageProps(s.landscape), children: s.children.map((c) => (c === TOC
      ? new TableOfContents('Mục lục', { hyperlink: true, headingStyleRange: '1-2', cachedEntries: outline })
      : c)) })),
  });
  // Nén lại, bỏ mục thư mục trong ZIP: Word có thể từ chối file như vậy khi mở qua dịch vụ cloud.
  const packed = await JSZip.loadAsync(await Packer.toArrayBuffer(doc));
  const clean = new JSZip();
  for (const entry of Object.values(packed.files)) {
    if (!entry.dir) clean.file(entry.name, await entry.async('uint8array'), { createFolders: false });
  }
  return [{ name: `${name}.docx`, blob: await clean.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }) }];
}

// ---------- Tài liệu 1: bộ test case ----------
const docCode = (project, kind, feature) => [project.document?.code_prefix, kind, feature].map(text).filter(Boolean).join('-').toUpperCase();
const approval = (d) => (d.status === 'approved' ? `Đã duyệt: ${d.approved_by}, ${d.approved_at}` : 'Bản nháp, chưa duyệt');
const numbered = (items) => list(items).map((s, i, all) => (all.length > 1 ? `${i + 1}. ${text(s)}` : text(s)));

function caseGroups(data) {
  const groups = new Map();
  for (const c of list(data.cases)) {
    if (!groups.has(c.group)) groups.set(c.group, []);
    groups.get(c.group).push(c);
  }
  return groups;
}

async function buildTestcase(project, data, out) {
  const code = docCode(project, 'TC', data.feature);
  const cases = list(data.cases);
  const front = [
    ...cover('Bộ test case', data.title, [
      ['Mã tài liệu', code], ['Dự án', project.name], ['Phiên bản', data.version],
      ['Ngày cập nhật', data.updated_at], ['Tình trạng', approval(data)],
    ], project),
    heading('1. Phạm vi'),
    ...list(data.scope).map((s) => bullet(s)),
    ...(list(data.out_of_scope).length > 0 ? [heading('Ngoài phạm vi', 2), ...list(data.out_of_scope).map((s) => bullet(s))] : []),
    heading('2. Tổng hợp'),
    table(['Nhóm', 'Số case', ...PRIORITIES], [
      ...[...caseGroups(data)].map(([g, items]) => [g, `${items.length}`, ...PRIORITIES.map((p) => `${items.filter((c) => c.priority === p).length}`)]),
      ['Tổng', `${cases.length}`, ...PRIORITIES.map((p) => `${cases.filter((c) => c.priority === p).length}`)].map((value) => ({ value, bold: true, fill: 'F3F4F6' })),
    ], [40, 15, 15, 15, 15]),
  ];
  if (list(data.open_questions).length > 0) {
    front.push(heading('3. Câu hỏi cần nghiệp vụ trả lời'),
      para('Các case liên quan đang dùng kết quả mong đợi tạm thời cho tới khi có câu trả lời.'),
      table(['Mã', 'Câu hỏi', 'Tạm hiểu', 'Case liên quan'], list(data.open_questions).map((q) => [q.id, q.question, q.assumption, list(q.cases).join(', ')]), [9, 41, 32, 18]));
  }
  const detail = [heading(list(data.open_questions).length > 0 ? '4. Chi tiết test case' : '3. Chi tiết test case')];
  for (const [group, items] of caseGroups(data)) {
    detail.push(heading(group, 2), table(
      ['Mã', 'Nội dung', 'Điều kiện trước', 'Các bước', 'Kết quả mong đợi', 'Ưu tiên', 'Nguồn'],
      items.map((c) => [{ value: c.id, bold: true }, c.title, list(c.preconditions), numbered(c.steps), numbered(c.expected), c.priority, c.source]),
      [10, 17, 15, 21, 21, 7, 10], LANDSCAPE), gap());
  }
  const sign = [heading('Phê duyệt'), ...signTable(['Người soạn', 'Đại diện nghiệp vụ', 'Người duyệt'])];
  return save(out, `Bộ test case: ${data.title}`, code, [{ children: front }, { landscape: true, children: detail }, { children: sign }]);
}

// ---------- Tài liệu 2: báo cáo kiểm thử ----------
async function buildReport(project, data, runData, runDir, out) {
  const code = `${docCode(project, 'BC', data.feature)}-${runData.run_id}`;
  const byCase = new Map(list(runData.results).map((r) => [text(r.case), r]));
  const rows = list(data.cases).map((c) => ({ c, r: byCase.get(text(c.id)) ?? { status: 'not_run', note: 'Chưa chạy trong lần này' } }));
  const count = Object.fromEntries(Object.keys(STATUS).map((k) => [k, rows.filter((x) => x.r.status === k).length]));
  const ran = count.pass + count.fail;
  const defects = list(runData.defects);
  // Kết luận tính từ dữ liệu, không nhận từ người soạn.
  const verdict = count.fail > 0 ? 'KHÔNG ĐẠT' : count.blocked + count.not_run > 0 ? 'CHƯA ĐỦ CƠ SỞ KẾT LUẬN' : 'ĐẠT';
  const tone = verdict === 'ĐẠT' ? STATUS.pass : verdict === 'KHÔNG ĐẠT' ? STATUS.fail : STATUS.blocked;
  const children = [
    ...cover('Báo cáo kiểm thử', data.title, [
      ['Mã tài liệu', code], ['Dự án', project.name], ['Ngày kiểm thử', runData.date], ['Môi trường', runData.environment],
      ['Người thực hiện', runData.tester], ['Bộ test case', `Phiên bản ${data.version}. ${approval(data)}`],
    ], project),
    ...toc(),
    heading('1. Kết luận'),
    table(null, [[{ value: verdict, bold: true, size: 28, color: tone.color, fill: tone.fill, align: AlignmentType.CENTER }]], [1]), gap(),
    para(`Đã chạy có kết quả ${ran}/${rows.length} test case: ${count.pass} đạt, ${count.fail} không đạt. ${count.blocked} case bị chặn, ${count.not_run} case chưa chạy.`),
    ...list(runData.summary).map((s) => para(s)),
    table(['Trạng thái', 'Số case', 'Tỷ lệ'], Object.keys(STATUS).map((k) => [statusCell(k), `${count[k]}`, `${((count[k] / rows.length) * 100).toFixed(1).replace('.', ',')}%`]), [40, 30, 30]),
    heading('2. Phạm vi và môi trường'),
    ...list(data.scope).map((s) => bullet(s)),
    gap(),
    keyValue([['Địa chỉ', runData.url], ['Trình duyệt', runData.browser], ['Phiên bản phần mềm', runData.build], ['Vai trò kiểm thử', list(runData.roles).join(', ')]].map(([k, v]) => [k, text(v) || 'Chưa ghi nhận'])),
    ...(list(runData.limitations).length > 0 ? [heading('Giới hạn của lần kiểm thử', 2), ...list(runData.limitations).map((s) => bullet(s))] : []),
    heading('3. Kết quả từng test case'),
    table(['Mã', 'Nội dung', 'Ưu tiên', 'Kết quả', 'Ghi chú'], rows.map(({ c, r }) => [
      { value: c.id, bold: true }, c.title, c.priority, statusCell(r.status),
      [text(r.note), list(r.defects).length > 0 ? `Lỗi: ${list(r.defects).join(', ')}` : ''].filter(Boolean),
    ]), [14, 34, 12, 14, 26]),
    heading('4. Danh sách lỗi'),
  ];
  if (defects.length === 0) children.push(para(ran > 0 ? 'Không ghi nhận lỗi trong các case đã chạy.' : 'Chưa có case nào chạy ra kết quả nên chưa có cơ sở ghi nhận lỗi.'));
  for (const d of defects) {
    children.push(heading(`${d.id}: ${d.title}`, 2), keyValue([
      ['Test case', d.case], ['Mức độ', d.severity], ['Các bước tái hiện', numbered(d.steps)],
      ['Kết quả mong đợi', d.expected], ['Kết quả thực tế', d.actual],
      ['Xác nhận', text(d.confirmed_by) ? `${d.confirmed_by} xác nhận là lỗi` : 'Chờ người phụ trách xác nhận'],
    ]), ...list(d.evidence).flatMap((e) => image(join(runDir, text(e.file)), e.caption)));
  }
  children.push(heading('5. Hình ảnh bằng chứng'));
  const proven = rows.filter(({ r }) => list(r.evidence).length > 0);
  if (proven.length === 0) children.push(para('Chưa có hình ảnh.'));
  for (const { c, r } of proven) {
    children.push(heading(`${c.id}: ${c.title}`, 2), ...list(r.evidence).flatMap((e) => image(join(runDir, text(e.file)), e.caption)));
  }
  children.push(heading('6. Xác nhận'), ...signTable(['Người kiểm thử', 'Đại diện nghiệp vụ', 'Người duyệt']));
  return save(out, `Báo cáo kiểm thử: ${data.title}`, code, [{ children }]);
}

// ---------- Tài liệu 3: nghiệp vụ chức năng (Markdown → Word) ----------
const PENDING = /(\[CẦN XÁC NHẬN[^\]]*\])/;
const PARTS = ['Require', 'Flow', 'Rule hệ thống', 'Thao tác từng bước', 'Giải thích từ ngữ'];
const RULE_PARTS = ['Kết quả sau khi duyệt', 'Khi kết quả không như mong đợi'];

/** Chuẩn 5 phần — xem references/spec-rules.md. */
function checkSpec(meta, body) {
  const topic = text(meta.title);
  const headings = marked.lexer(body).filter((t) => t.type === 'heading' && t.depth > 1);
  for (const h of headings) {
    if (!unescape(h.text).startsWith(`${topic} — `)) fail(`Tiêu đề "${h.text}" phải mở đầu bằng "${topic} — "`);
  }
  const position = (depth, part) => headings.findIndex((h) => h.depth === depth && unescape(h.text) === `${topic} — ${part}`);
  const found = PARTS.map((part) => position(2, part));
  for (const [i, part] of PARTS.entries()) if (found[i] === -1) fail(`Thiếu phần "## ${topic} — ${part}"`);
  if (!found.includes(-1) && found.some((p, i) => i > 0 && p < found[i - 1])) fail(`5 phần phải theo thứ tự: ${PARTS.join(', ')}`);
  for (const part of RULE_PARTS) if (position(3, part) === -1) fail(`Phần Rule hệ thống thiếu mục "### ${topic} — ${part}"`);
  for (const line of ['Tên gọi khác:', 'Áp dụng cho:', 'Bộ phận phụ trách:', 'Người xác nhận logic hệ thống:']) {
    if (!new RegExp(`^${line}\\s*\\S`, 'm').test(body)) fail(`Thiếu dòng "${line}"`);
  }
  const pending = body.replaceAll(/<!--[\s\S]*?-->/g, '').match(new RegExp(PENDING, 'g'))?.length ?? 0;
  if (meta.status === 'approved') {
    if (!(text(meta.approved_by) && text(meta.approved_at))) fail('status là approved nhưng thiếu approved_by hoặc approved_at');
    if (pending > 0) fail(`Không được duyệt khi còn ${pending} chỗ [CẦN XÁC NHẬN]`);
  }
  return pending;
}

function inline(tokens, style = {}) {
  return (tokens ?? []).flatMap((t) => {
    if (t.type === 'strong') return inline(t.tokens, { ...style, bold: true });
    if (t.type === 'em') return inline(t.tokens, { ...style, italics: true });
    if (t.type === 'codespan') return [new TextRun({ ...style, text: t.text, font: 'Courier New' })];
    if (t.type === 'br') return [new TextRun({ break: 1 })];
    if (t.type === 'link' && /^https?:/.test(t.href)) return [new ExternalHyperlink({ link: t.href, children: inline(t.tokens, { ...style, color: '0563C1', underline: {} }) })];
    if (t.tokens) return inline(t.tokens, style);
    return unescape(t.text ?? '').split(PENDING).filter(Boolean)
      .map((part) => new TextRun({ ...style, text: part, ...(PENDING.test(part) ? { highlight: 'yellow' } : {}) }));
  });
}
const unescape = (s) => s.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&');

function markdown(tokens, dir) {
  const items = (l, level) => l.items.flatMap((it) => it.tokens.flatMap((t) =>
    t.type === 'list' ? items(t, level + 1)
      : t.type === 'space' ? []
        : [para(inline(t.tokens), { numbering: { reference: l.ordered ? 'numbers' : 'bullets', level: Math.min(level, 2), instance: l.ordered ? l.instance : undefined }, spacing: { after: 60 } })]));
  let instance = 0;
  return tokens.flatMap((t) => {
    if (t.type === 'heading') {
      if (t.depth === 1) return []; // tên chủ đề đã có ở trang bìa
      const level = Math.min(Math.max(t.depth - 1, 1), 3);
      noteHeading(unescape(t.text), level);
      return [new Paragraph({ heading: HeadingLevel[`HEADING_${level}`], children: inline(t.tokens) })];
    }
    if (t.type === 'paragraph') {
      const img = t.tokens.length === 1 && t.tokens[0].type === 'image' ? t.tokens[0] : null;
      return img ? image(join(dir, decodeURI(img.href)), img.text) : [para(inline(t.tokens))];
    }
    if (t.type === 'list') { instance += 1; return items({ ...t, instance }, 0); }
    if (t.type === 'table') {
      const size = (i) => Math.min(Math.max(...[t.header[i], ...t.rows.map((r) => r[i])].map((c) => c.text.length), 8), 60);
      return [table(t.header.map((h) => h.text), t.rows.map((r) => r.map((c) => [{ runs: inline(c.tokens).length > 0 ? inline(c.tokens, { size: 20 }) : [run('')] }])), t.header.map((_, i) => size(i))), gap()];
    }
    if (t.type === 'blockquote') return t.tokens.flatMap((x) => [para(inline(x.tokens), { indent: { left: 300 }, border: { left: { style: BorderStyle.SINGLE, size: 18, color: theme.color, space: 8 } } })]);
    if (['space', 'html', 'hr'].includes(t.type)) return [];
    throw new Error(`Tài liệu dùng định dạng Markdown chưa hỗ trợ: ${t.type}`);
  });
}

async function buildSpec(project, file, out) {
  const raw = readText(file);
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error('Tài liệu nghiệp vụ thiếu phần đầu giữa hai dòng ---');
  const meta = parseYaml(m[1]);
  for (const key of ['feature', 'title', 'version', 'status', 'updated_at']) if (!text(meta[key])) fail(`Tài liệu nghiệp vụ thiếu "${key}"`);
  if (list(meta.history).length === 0) fail('Tài liệu nghiệp vụ thiếu "history" (lịch sử phiên bản)');
  const pending = checkSpec(meta, m[2]);
  stopIfErrors();
  const code = docCode(project, 'NV', meta.feature);
  const children = [
    ...cover('Tài liệu nghiệp vụ chức năng', meta.title, [
      ['Mã tài liệu', code], ['Dự án', project.name], ['Phiên bản', meta.version], ['Ngày cập nhật', meta.updated_at], ['Tình trạng', approval(meta)],
    ], project),
    para('LỊCH SỬ PHIÊN BẢN', { spacing: { after: 160 } }, { bold: true, size: 28, color: theme.color }),
    table(['Phiên bản', 'Ngày', 'Người sửa', 'Nội dung thay đổi'], list(meta.history).map((h) => [h.version, h.date, h.author, h.change]), [14, 16, 22, 48]), gap(),
    ...toc(),
    ...markdown(marked.lexer(m[2]), dirname(file)),
    heading('Phê duyệt'), ...signTable(['Người soạn', 'Đại diện nghiệp vụ', 'Người duyệt']),
  ];
  const result = await save(out, `Tài liệu nghiệp vụ: ${meta.title}`, code, [{ children }]);
  // Bản cho kho tài liệu AI: bỏ phần đầu và ghi chú nội bộ. Chỉ xuất khi đã duyệt.
  if (meta.status === 'approved') {
    const body = m[2].replaceAll(/<!--[\s\S]*?-->/g, '').trim();
    result.push({ name: `${out}.md`, blob: new Blob([`${body}\n\nCập nhật: ${meta.updated_at}\n`], { type: 'text/markdown' }) });
  } else {
    result.note = `Bản nháp, còn ${pending} chỗ [CẦN XÁC NHẬN].`;
  }
  return result;
}

// ---------- Trang ----------
/** Mỗi tài liệu xuất được: tiêu đề, file nguồn, hàm dựng. */
function findJobs(project) {
  const base = (file) => file.split('/').pop().replace(/\.(ya?ml|md)$/, '');
  const jobs = [];
  for (const file of [...files.keys()].sort()) {
    if (/^cases\/[^/]+\.ya?ml$/.test(file)) {
      jobs.push({ kind: 'Bộ test case', file, build: () => {
        const data = readYaml(file);
        checkCases(data);
        stopIfErrors();
        return buildTestcase(project, data, `${base(file)}-test-case`);
      } });
    } else if (/^docs\/[^/]+\.md$/.test(file)) {
      jobs.push({ kind: 'Tài liệu nghiệp vụ', file, build: () => buildSpec(project, file, `${base(file)}-tai-lieu-nghiep-vu`) });
    } else if (/^runs\/[^/]+\/result\.ya?ml$/.test(file)) {
      jobs.push({ kind: 'Báo cáo kiểm thử', file, build: () => {
        const dir = dirname(file);
        const data = readYaml(`${dir}/cases.yaml`);
        const result = readYaml(file);
        checkRun(result, checkCases(data), dir);
        stopIfErrors();
        return buildReport(project, data, result, dir, `${text(data.feature)}-bao-cao-${text(result.run_id)}`);
      } });
    }
  }
  return jobs;
}

const $ = (id) => document.getElementById(id);
function element(tag, content, className) {
  const el = document.createElement(tag);
  if (content) el.textContent = content;
  if (className) el.className = className;
  return el;
}

async function showJob(job) {
  const card = element('li', '', 'card');
  card.append(element('strong', job.kind), element('span', job.file, 'path'));
  $('list').append(card);
  errors = [];
  outline = [];
  figure = 0;
  try {
    const result = await job.build();
    if (result.note) card.append(element('p', result.note, 'note'));
    for (const { name, blob } of result) {
      const link = element('a', `Tải ${name}`, 'button');
      link.href = URL.createObjectURL(blob);
      link.download = name;
      card.append(link);
    }
  } catch (error) {
    card.classList.add('bad');
    card.append(element('p', 'Chưa xuất được, cần sửa:'));
    const problems = element('ul');
    for (const line of error.message.split('\n')) problems.append(element('li', line));
    card.append(problems);
  }
}

async function open(selected) {
  $('list').replaceChildren();
  $('status').textContent = 'Đang đọc...';
  // Chọn cả thư mục thì có webkitRelativePath; bỏ phần đứng trước project.yaml.
  const paths = selected.map((f) => [f.webkitRelativePath || f.name, f]);
  const root = paths.map(([p]) => p).filter((p) => p.split('/').pop() === 'project.yaml').sort((a, b) => a.length - b.length)[0];
  if (!root) {
    $('status').textContent = 'Thư mục này không có project.yaml. Hãy chọn đúng thư mục test của dự án.';
    return;
  }
  const prefix = root.slice(0, -'project.yaml'.length);
  const wanted = paths.filter(([p]) => p.startsWith(prefix) && /\.(ya?ml|md|png|jpe?g)$/i.test(p) && !p.slice(prefix.length).startsWith('output/'));
  files = new Map(await Promise.all(wanted.map(async ([p, f]) => [p.slice(prefix.length).normalize('NFC'), new Uint8Array(await f.arrayBuffer())])));
  errors = [];
  try {
    const project = readYaml('project.yaml');
    stopIfErrors();
    const d = project.document ?? {};
    theme = { company: text(d.company), department: text(d.department), font: text(d.font) || 'Times New Roman', color: text(d.color).replace('#', '') || '1F4E79' };
    const jobs = findJobs(project);
    // Lần lượt: các hàm dựng dùng chung bộ đếm hình và mục lục.
    for (const job of jobs) await showJob(job);
    $('status').textContent = jobs.length > 0 ? `${text(project.name)}: ${jobs.length} tài liệu` : 'Chưa có test case, kết quả hay tài liệu nào.';
  } catch (error) {
    $('status').textContent = `Không đọc được project.yaml: ${error.message}`;
  }
}

$('folder').addEventListener('change', (event) => open([...event.target.files]));
