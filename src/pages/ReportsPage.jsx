import { useMemo, useState } from 'react';
import {
  FileSpreadsheet,
  FileText,
  RefreshCw,
  RotateCcw,
  SearchX,
} from 'lucide-react';
import Tooltip from '../components/common/Tooltip';
import ModernPageHeader from '../components/layout/ModernPageHeader';
import InteractiveDataTable from '../components/common/InteractiveDataTable';
import StatusBadge from '../components/common/StatusBadge';
import FormField from '../components/common/FormField';
import { useToast } from '../context/toastStore';
import {
  DASHBOARD_SRS_MOVEMENTS,
  INITIAL_DELIVERY_BOYS,
} from '../data/mockGcdmsData';

const REPORT_DEFINITIONS = [
  {
    key: 'daily_delivery',
    label: 'Daily Delivery Report',
    description:
      'Completed consumer cylinder deliveries, empty pickups, and driver remarks by date.',
    filters: ['fromDate', 'toDate', 'deliveryBoyId'],
  },
  {
    key: 'delivery_boy_performance',
    label: 'Delivery-Boy Performance Report',
    description:
      'Issued, delivered, empty returned, full returned, and closing status per delivery boy.',
    filters: ['fromDate', 'toDate', 'deliveryBoyId'],
  },
  {
    key: 'consumer_history',
    label: 'Consumer History Report',
    description:
      'Cylinder delivery and empty cylinder return ledger filtered by consumer and date.',
    filters: ['fromDate', 'toDate', 'consumer'],
  },
  {
    key: 'stock_movement',
    label: 'Stock Movement Report',
    description:
      'Depot stock movements covering plant refills, route allocations, recoveries, and holds.',
    filters: ['fromDate', 'toDate'],
  },
];

const DELIVERY_RECORDS = [
  {
    id: 'DLV-401',
    date: '2026-12-02',
    deliveryBoyId: 'DB-101',
    deliveryBoy: 'Ramesh Sharma',
    consumer: 'Hotel Annapurna',
    sku: '19 kg Commercial',
    fullDelivered: 8,
    emptyCollected: 8,
    remarks: 'Morning bulk kitchen drop verified.',
  },
  {
    id: 'DLV-402',
    date: '2026-12-02',
    deliveryBoyId: 'DB-102',
    deliveryBoy: 'Suresh Verma',
    consumer: 'Metro Hospital Kitchen',
    sku: '19 kg Commercial',
    fullDelivered: 12,
    emptyCollected: 12,
    remarks: 'Signed gate pass #GP-882.',
  },
  {
    id: 'DLV-403',
    date: '2026-12-02',
    deliveryBoyId: 'DB-104',
    deliveryBoy: 'Anil Nair',
    consumer: 'Sunrise Residency',
    sku: '14.2 kg Domestic',
    fullDelivered: 6,
    emptyCollected: 5,
    remarks: '1 empty cylinder deferred to next visit.',
  },
  {
    id: 'DLV-404',
    date: '2026-12-02',
    deliveryBoyId: 'DB-105',
    deliveryBoy: 'Mahesh Yadav',
    consumer: 'Green Valley Bakers',
    sku: '19 kg Commercial',
    fullDelivered: 10,
    emptyCollected: 10,
    remarks: 'Zero variance collection.',
  },
  {
    id: 'DLV-405',
    date: '2026-12-01',
    deliveryBoyId: 'DB-103',
    deliveryBoy: 'Vikram Patel',
    consumer: 'Sai Krupa Canteen',
    sku: '19 kg Commercial',
    fullDelivered: 7,
    emptyCollected: 7,
    remarks: 'Afternoon canteen refill.',
  },
  {
    id: 'DLV-406',
    date: '2026-12-01',
    deliveryBoyId: 'DB-106',
    deliveryBoy: 'Deepak Joshi',
    consumer: 'Shivam Enterprises',
    sku: '47.5 kg Industrial',
    fullDelivered: 4,
    emptyCollected: 4,
    remarks: 'Industrial manifold connection checked.',
  },
  {
    id: 'DLV-407',
    date: '2026-11-30',
    deliveryBoyId: 'DB-101',
    deliveryBoy: 'Ramesh Sharma',
    consumer: 'Omkar Hostel Mess',
    sku: '14.2 kg Domestic',
    fullDelivered: 9,
    emptyCollected: 9,
    remarks: 'Evening hostel block delivery.',
  },
  {
    id: 'DLV-408',
    date: '2026-11-30',
    deliveryBoyId: 'DB-103',
    deliveryBoy: 'Vikram Patel',
    consumer: 'Kaveri Tiffins',
    sku: '5 kg FTL Compact',
    fullDelivered: 5,
    emptyCollected: 4,
    remarks: '1 empty valve cap replaced.',
  },
  {
    id: 'DLV-409',
    date: '2026-11-29',
    deliveryBoyId: 'DB-105',
    deliveryBoy: 'Mahesh Yadav',
    consumer: 'Hotel Annapurna',
    sku: '19 kg Commercial',
    fullDelivered: 8,
    emptyCollected: 8,
    remarks: 'Weekend stock top-up.',
  },
  {
    id: 'DLV-410',
    date: '2026-11-29',
    deliveryBoyId: 'DB-102',
    deliveryBoy: 'Suresh Verma',
    consumer: 'Metro Hospital Kitchen',
    sku: '19 kg Commercial',
    fullDelivered: 10,
    emptyCollected: 10,
    remarks: 'Delivered before 09:00 AM.',
  },
  {
    id: 'DLV-411',
    date: '2026-11-28',
    deliveryBoyId: 'DB-104',
    deliveryBoy: 'Anil Nair',
    consumer: 'Sunrise Residency',
    sku: '14.2 kg Domestic',
    fullDelivered: 5,
    emptyCollected: 5,
    remarks: 'Regular route delivery.',
  },
  {
    id: 'DLV-412',
    date: '2026-11-28',
    deliveryBoyId: 'DB-106',
    deliveryBoy: 'Deepak Joshi',
    consumer: 'Green Valley Bakers',
    sku: '19 kg Commercial',
    fullDelivered: 9,
    emptyCollected: 8,
    remarks: '1 empty pickup scheduled tomorrow.',
  },
];

const STOCK_MOVEMENT_RECORDS = [
  {
    id: 'TX-9041',
    date: '2026-12-02',
    typeLabel: 'Route Allocation',
    sku: '14.2 kg Domestic',
    actor: 'Ramesh Sharma',
    quantity: -42,
    status: 'completed',
    remarks: 'Morning shift dispatch - North Sector A',
  },
  {
    id: 'TX-9040',
    date: '2026-12-02',
    typeLabel: 'Empty Recovery',
    sku: '19 kg Commercial',
    actor: 'Suresh Verma',
    quantity: 28,
    status: 'approved',
    remarks: 'Day closing verified & empty stock logged',
  },
  {
    id: 'TX-9039',
    date: '2026-12-02',
    typeLabel: 'Plant Refill Inward',
    sku: '14.2 kg Domestic',
    actor: 'Depot Receiver',
    quantity: 180,
    status: 'completed',
    remarks: 'Bottling plant morning tanker intake',
  },
  {
    id: 'TX-9038',
    date: '2026-12-02',
    typeLabel: 'Defective Quarantine',
    sku: '19 kg Commercial',
    actor: 'Deepak Joshi',
    quantity: -2,
    status: 'pending',
    remarks: 'O-ring seal wear marked for safety hold',
  },
  {
    id: 'TX-9037',
    date: '2026-12-01',
    typeLabel: 'Empty Recovery',
    sku: '14.2 kg Domestic',
    actor: 'Mahesh Yadav',
    quantity: 40,
    status: 'approved',
    remarks: 'Evening shift reconciliation completed',
  },
  {
    id: 'TX-9036',
    date: '2026-12-01',
    typeLabel: 'Audit Adjustment',
    sku: '5 kg FTL Compact',
    actor: 'Rajesh Kumar',
    quantity: -1,
    status: 'discrepancy',
    remarks: 'Pending customer cylinder pickup receipt',
  },
  {
    id: 'TX-9035',
    date: '2026-12-01',
    typeLabel: 'Plant Refill Inward',
    sku: '5 kg FTL Compact',
    actor: 'Depot Receiver',
    quantity: 95,
    status: 'completed',
    remarks: 'Afternoon plant batch check-in',
  },
  {
    id: 'TX-9034',
    date: '2026-11-30',
    typeLabel: 'Route Allocation',
    sku: '19 kg Commercial',
    actor: 'Vikram Patel',
    quantity: -36,
    status: 'approved',
    remarks: 'Commercial route full stock dispatch',
  },
  {
    id: 'TX-9033',
    date: '2026-11-29',
    typeLabel: 'Plant Refill Inward',
    sku: '47.5 kg Industrial',
    actor: 'Depot Receiver',
    quantity: 60,
    status: 'completed',
    remarks: 'Industrial refill batch GRN-768',
  },
  {
    id: 'TX-9032',
    date: '2026-11-28',
    typeLabel: 'Empty Recovery',
    sku: '14.2 kg Domestic',
    actor: 'Anil Nair',
    quantity: 22,
    status: 'approved',
    remarks: 'South Colony empty cylinder return',
  },
];

const EMPTY_FILTERS = {
  fromDate: '',
  toDate: '',
  deliveryBoyId: 'all',
  consumer: 'all',
};

function formatDisplayDate(isoDate) {
  if (!isoDate) return '-';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

function validateDateRange(fromDate, toDate) {
  const errors = {};
  if (fromDate && toDate && fromDate > toDate) {
    errors.fromDate = 'From Date must not be later than To Date.';
    errors.toDate = 'To Date must not be earlier than From Date.';
  }
  return errors;
}

function toSafeAscii(value) {
  return String(value ?? '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function escapePdfLiteral(text) {
  return toSafeAscii(text)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Pure-JS PDF 1.4 tabular report generator (A4 Landscape: 842 x 595 pt).
 * Uses built-in PDF Standard 14 fonts (Helvetica-Bold & Courier) with exact
 * byte offsets so the generated file opens cleanly without external packages.
 */
function buildReportPdfBlob({ title, filterSummary, headers, rows }) {
  const encoder = new TextEncoder();
  const pageWidth = 842;
  const pageHeight = 595;
  const leftMargin = 36;
  const maxLineChars = 122;
  const colWidths = headers.map((h, idx) => {
    const maxDataLen = rows.reduce((maxLen, r) => {
      const len = toSafeAscii(r[idx]).length;
      return Math.max(maxLen, len);
    }, 0);
    return Math.min(30, Math.max(toSafeAscii(h).length, maxDataLen, 8));
  });

  const totalColWidth = colWidths.reduce((s, w) => s + w, 0);
  const gapCount = Math.max(1, headers.length - 1);
  const availableForCols = Math.max(40, maxLineChars - gapCount * 2);
  const scaledWidths =
    totalColWidth > availableForCols
      ? colWidths.map((w) =>
        Math.max(6, Math.floor((w / totalColWidth) * availableForCols)),
      )
      : colWidths;

  const formatRowLine = (cells) =>
    cells
      .map((cell, idx) => {
        const width = scaledWidths[idx];
        const raw = toSafeAscii(cell);
        const clipped =
          raw.length > width ? `${raw.slice(0, Math.max(1, width - 2))}..` : raw;
        return clipped.padEnd(width, ' ');
      })
      .join('  ');

  const headerLine = formatRowLine(headers);
  const dividerLine = '-'.repeat(Math.min(maxLineChars, headerLine.length));
  const dataLines = rows.map((r) => formatRowLine(r));
  const rowsPerPage = 32;
  const pageChunks = [];
  for (let i = 0; i < dataLines.length; i += rowsPerPage) {
    pageChunks.push(dataLines.slice(i, i + rowsPerPage));
  }
  if (pageChunks.length === 0) {
    pageChunks.push([]);
  }

  const objects = [];
  // 1: Catalog, 2: Pages, 3: Helvetica-Bold, 4: Courier
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push(''); // placeholder for 2 0 obj (Pages)
  objects.push(
    '3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  );
  objects.push(
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n',
  );

  const pageObjectIds = [];
  let nextObjId = 5;
  const generatedStamp = new Date().toISOString().slice(0, 16).replace('T', ' ');

  pageChunks.forEach((chunk, pageIndex) => {
    const pageId = nextObjId++;
    const contentId = nextObjId++;
    pageObjectIds.push(pageId);

    const commands = [];
    commands.push('BT');
    commands.push(`/F1 14 Tf`);
    commands.push(`${leftMargin} ${pageHeight - 44} Td`);
    commands.push(`(${escapePdfLiteral(`GCDMS - ${title}`)}) Tj`);

    commands.push(`/F2 8.5 Tf`);
    commands.push(`0 -18 Td`);
    commands.push(
      `(${escapePdfLiteral(
        `Filters: ${filterSummary} | Generated: ${generatedStamp} | Page ${pageIndex + 1
        } of ${pageChunks.length}`,
      )}) Tj`,
    );

    commands.push(`0 -20 Td`);
    commands.push(`(${escapePdfLiteral(headerLine)}) Tj`);
    commands.push(`0 -11 Td`);
    commands.push(`(${escapePdfLiteral(dividerLine)}) Tj`);

    chunk.forEach((line) => {
      commands.push(`0 -13 Td`);
      commands.push(`(${escapePdfLiteral(line)}) Tj`);
    });

    commands.push('ET');
    const streamData = commands.join('\n');
    const streamLength = encoder.encode(streamData).length;

    objects.push(
      `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`,
    );
    objects.push(
      `${contentId} 0 obj\n<< /Length ${streamLength} >>\nstream\n${streamData}\nendstream\nendobj\n`,
    );
  });

  objects[1] = `2 0 obj\n<< /Type /Pages /Kids [${pageObjectIds
    .map((id) => `${id} 0 R`)
    .join(' ')}] /Count ${pageObjectIds.length} >>\nendobj\n`;

  const chunks = [];
  let byteOffset = 0;
  const headerStr = '%PDF-1.4\n';
  chunks.push(encoder.encode(headerStr));
  byteOffset += chunks[0].length;

  const xrefOffsets = [0];
  for (const objStr of objects) {
    xrefOffsets.push(byteOffset);
    const bytes = encoder.encode(objStr);
    chunks.push(bytes);
    byteOffset += bytes.length;
  }

  const xrefStart = byteOffset;
  const xrefLines = [`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`];
  for (let i = 1; i < xrefOffsets.length; i += 1) {
    xrefLines.push(`${String(xrefOffsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
  chunks.push(encoder.encode(xrefLines.join('') + trailer));

  return new Blob(chunks, { type: 'application/pdf' });
}

export default function ReportsPage() {
  const { showToast } = useToast();
  const [selectedReport, setSelectedReport] = useState('daily_delivery');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [dateErrors, setDateErrors] = useState({});

  const activeReportMeta = useMemo(
    () =>
      REPORT_DEFINITIONS.find((r) => r.key === selectedReport) ||
      REPORT_DEFINITIONS[0],
    [selectedReport],
  );

  const deliveryBoyOptions = useMemo(
    () => INITIAL_DELIVERY_BOYS.map((d) => ({ id: d.id, name: d.name })),
    [],
  );

  const consumerOptions = useMemo(
    () =>
      Array.from(new Set(DELIVERY_RECORDS.map((r) => r.consumer))).sort(
        (a, b) => a.localeCompare(b),
      ),
    [],
  );

  const handleDateChange = (field, value) => {
    const next = { ...filters, [field]: value };
    setFilters(next);
    setDateErrors(validateDateRange(next.fromDate, next.toDate));
  };

  const handleReportSwitch = (reportKey) => {
    setSelectedReport(reportKey);
    const nextMeta = REPORT_DEFINITIONS.find((r) => r.key === reportKey);
    const allowed = new Set(nextMeta?.filters || []);
    setFilters((prev) => ({
      fromDate: allowed.has('fromDate') ? prev.fromDate : '',
      toDate: allowed.has('toDate') ? prev.toDate : '',
      deliveryBoyId: allowed.has('deliveryBoyId') ? prev.deliveryBoyId : 'all',
      consumer: allowed.has('consumer') ? prev.consumer : 'all',
    }));
  };

  const handleResetFilters = () => {
    setFilters(EMPTY_FILTERS);
    setDateErrors({});
  };

  const hasDateValidationError = Object.keys(dateErrors).length > 0;

  const { rows, columns, exportHeaders, exportRows } = useMemo(() => {
    const matchesDateRange = (isoDate) => {
      if (hasDateValidationError) return false;
      if (filters.fromDate && isoDate < filters.fromDate) return false;
      if (filters.toDate && isoDate > filters.toDate) return false;
      return true;
    };

    if (selectedReport === 'daily_delivery') {
      const filtered = DELIVERY_RECORDS.filter((r) => {
        if (!matchesDateRange(r.date)) return false;
        if (
          filters.deliveryBoyId !== 'all' &&
          r.deliveryBoyId !== filters.deliveryBoyId
        ) {
          return false;
        }
        return true;
      });

      return {
        rows: filtered,
        columns: [
          {
            key: 'date',
            label: 'Date',
            sortable: true,
            minWidth: '125px',
            render: (val) => (
              <span className="fw-semibold tabular-nums">
                {formatDisplayDate(val)}
              </span>
            ),
          },
          {
            key: 'deliveryBoy',
            label: 'Delivery Boy',
            sortable: true,
            minWidth: '165px',
            render: (val) => <span className="fw-semibold">{val}</span>,
          },
          {
            key: 'consumer',
            label: 'Consumer',
            sortable: true,
            minWidth: '180px',
          },
          {
            key: 'fullDelivered',
            label: 'Full Delivered',
            align: 'right',
            numeric: true,
            sortable: true,
            minWidth: '130px',
          },
          {
            key: 'emptyCollected',
            label: 'Empty Collected',
            align: 'right',
            numeric: true,
            sortable: true,
            minWidth: '140px',
          },
          {
            key: 'remarks',
            label: 'Remarks',
            ellipsis: true,
            maxWidth: '240px',
            minWidth: '180px',
          },
        ],
        exportHeaders: [
          'Date',
          'Delivery Boy',
          'Consumer',
          'Full Delivered',
          'Empty Collected',
          'Remarks',
        ],
        exportRows: filtered.map((r) => [
          r.date,
          r.deliveryBoy,
          r.consumer,
          r.fullDelivered,
          r.emptyCollected,
          r.remarks,
        ]),
      };
    }

    if (selectedReport === 'delivery_boy_performance') {
      const filtered = DASHBOARD_SRS_MOVEMENTS.filter((r) => {
        if (!matchesDateRange(r.date)) return false;
        if (
          filters.deliveryBoyId !== 'all' &&
          r.deliveryBoyId !== filters.deliveryBoyId
        ) {
          return false;
        }
        return true;
      }).map((r, idx) => ({
        id: `${r.date}-${r.deliveryBoyId}-${idx}`,
        ...r,
      }));

      return {
        rows: filtered,
        columns: [
          {
            key: 'date',
            label: 'Date',
            sortable: true,
            minWidth: '125px',
            render: (val) => (
              <span className="fw-semibold tabular-nums">
                {formatDisplayDate(val)}
              </span>
            ),
          },
          {
            key: 'deliveryBoy',
            label: 'Delivery Boy',
            sortable: true,
            minWidth: '165px',
            render: (val) => <span className="fw-semibold">{val}</span>,
          },
          {
            key: 'vehicleNo',
            label: 'Vehicle No.',
            sortable: true,
            minWidth: '135px',
            render: (val) => <span className="font-mono-code">{val}</span>,
          },
          {
            key: 'issued',
            label: 'Issued',
            align: 'right',
            numeric: true,
            sortable: true,
            minWidth: '90px',
          },
          {
            key: 'delivered',
            label: 'Delivered',
            align: 'right',
            numeric: true,
            sortable: true,
            minWidth: '105px',
          },
          {
            key: 'emptyReturned',
            label: 'Empty Returned',
            align: 'right',
            numeric: true,
            sortable: true,
            minWidth: '135px',
          },
          {
            key: 'fullReturned',
            label: 'Full Returned',
            align: 'right',
            numeric: true,
            sortable: true,
            minWidth: '125px',
          },
          {
            key: 'status',
            label: 'Status',
            sortable: true,
            minWidth: '125px',
            render: (val) => <StatusBadge status={val} />,
          },
        ],
        exportHeaders: [
          'Date',
          'Delivery Boy',
          'Vehicle No.',
          'Issued',
          'Delivered',
          'Empty Returned',
          'Full Returned',
          'Status',
        ],
        exportRows: filtered.map((r) => [
          r.date,
          r.deliveryBoy,
          r.vehicleNo,
          r.issued,
          r.delivered,
          r.emptyReturned,
          r.fullReturned,
          r.status,
        ]),
      };
    }

    if (selectedReport === 'consumer_history') {
      const filtered = DELIVERY_RECORDS.filter((r) => {
        if (!matchesDateRange(r.date)) return false;
        if (filters.consumer !== 'all' && r.consumer !== filters.consumer) {
          return false;
        }
        return true;
      });

      return {
        rows: filtered,
        columns: [
          {
            key: 'date',
            label: 'Date',
            sortable: true,
            minWidth: '125px',
            render: (val) => (
              <span className="fw-semibold tabular-nums">
                {formatDisplayDate(val)}
              </span>
            ),
          },
          {
            key: 'consumer',
            label: 'Consumer',
            sortable: true,
            minWidth: '185px',
            render: (val) => <span className="fw-semibold">{val}</span>,
          },
          {
            key: 'deliveryBoy',
            label: 'Delivery Boy',
            sortable: true,
            minWidth: '160px',
          },
          {
            key: 'sku',
            label: 'Cylinder Type',
            sortable: true,
            minWidth: '150px',
          },
          {
            key: 'fullDelivered',
            label: 'Full Delivered',
            align: 'right',
            numeric: true,
            sortable: true,
            minWidth: '125px',
          },
          {
            key: 'emptyCollected',
            label: 'Empty Collected',
            align: 'right',
            numeric: true,
            sortable: true,
            minWidth: '135px',
          },
          {
            key: 'remarks',
            label: 'Remarks',
            ellipsis: true,
            maxWidth: '220px',
            minWidth: '170px',
          },
        ],
        exportHeaders: [
          'Date',
          'Consumer',
          'Delivery Boy',
          'Cylinder Type',
          'Full Delivered',
          'Empty Collected',
          'Remarks',
        ],
        exportRows: filtered.map((r) => [
          r.date,
          r.consumer,
          r.deliveryBoy,
          r.sku,
          r.fullDelivered,
          r.emptyCollected,
          r.remarks,
        ]),
      };
    }

    // stock_movement
    const filtered = STOCK_MOVEMENT_RECORDS.filter((r) =>
      matchesDateRange(r.date),
    );

    return {
      rows: filtered,
      columns: [
        {
          key: 'date',
          label: 'Date',
          sortable: true,
          minWidth: '125px',
          render: (val) => (
            <span className="fw-semibold tabular-nums">
              {formatDisplayDate(val)}
            </span>
          ),
        },
        {
          key: 'id',
          label: 'Tx ID',
          sortable: true,
          minWidth: '105px',
          render: (val) => (
            <span className="font-mono-code fw-semibold">{val}</span>
          ),
        },
        {
          key: 'typeLabel',
          label: 'Movement',
          sortable: true,
          minWidth: '170px',
          render: (val) => <span className="fw-semibold">{val}</span>,
        },
        {
          key: 'sku',
          label: 'Cylinder SKU',
          sortable: true,
          minWidth: '150px',
        },
        {
          key: 'actor',
          label: 'Handled By',
          sortable: true,
          minWidth: '145px',
        },
        {
          key: 'quantity',
          label: 'Quantity',
          align: 'right',
          numeric: true,
          sortable: true,
          minWidth: '105px',
          render: (val) => (
            <span
              className="fw-bold tabular-nums"
              style={{
                color:
                  val >= 0 ? 'var(--gcdms-success-ink)' : 'var(--gcdms-ink)',
              }}
            >
              {val >= 0 ? `+${val}` : val}
            </span>
          ),
        },
        {
          key: 'status',
          label: 'Status',
          sortable: true,
          minWidth: '125px',
          render: (val) => <StatusBadge status={val} />,
        },
      ],
      exportHeaders: [
        'Date',
        'Tx ID',
        'Movement',
        'Cylinder SKU',
        'Handled By',
        'Quantity',
        'Status',
      ],
      exportRows: filtered.map((r) => [
        r.date,
        r.id,
        r.typeLabel,
        r.sku,
        r.actor,
        r.quantity >= 0 ? `+${r.quantity}` : r.quantity,
        r.status,
      ]),
    };
  }, [selectedReport, filters, hasDateValidationError]);

  const showFilter = (filterName) =>
    activeReportMeta.filters.includes(filterName);

  const hasActiveFilters = Boolean(
    filters.fromDate ||
    filters.toDate ||
    (showFilter('deliveryBoyId') && filters.deliveryBoyId !== 'all') ||
    (showFilter('consumer') && filters.consumer !== 'all'),
  );

  const buildFilterSummary = () => {
    const parts = [];
    if (filters.fromDate || filters.toDate) {
      parts.push(
        `${filters.fromDate || 'Start'} to ${filters.toDate || 'Latest'}`,
      );
    } else {
      parts.push('All Dates');
    }
    if (showFilter('deliveryBoyId')) {
      const driverName =
        filters.deliveryBoyId === 'all'
          ? 'All Delivery Boys'
          : deliveryBoyOptions.find((d) => d.id === filters.deliveryBoyId)
            ?.name || filters.deliveryBoyId;
      parts.push(`Delivery Boy: ${driverName}`);
    }
    if (showFilter('consumer')) {
      parts.push(
        `Consumer: ${filters.consumer === 'all' ? 'All Consumers' : filters.consumer
        }`,
      );
    }
    return parts.join(' | ');
  };

  const handleExportCsv = () => {
    if (exportRows.length === 0) {
      showToast({
        type: 'warning',
        title: 'Nothing to Export',
        message: 'No matching report records available for CSV export.',
      });
      return;
    }

    try {
      const escapeCsv = (val) => {
        const str = String(val ?? '');
        if (/[",\n]/.test(str)) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      };

      const csvLines = [
        exportHeaders.map(escapeCsv).join(','),
        ...exportRows.map((row) => row.map(escapeCsv).join(',')),
      ];
      const blob = new Blob([`\uFEFF${csvLines.join('\r\n')}`], {
        type: 'text/csv;charset=utf-8;',
      });
      const filename = `gcdms-${selectedReport.replace(/_/g, '-')}-${new Date()
        .toISOString()
        .slice(0, 10)}.csv`;

      triggerBlobDownload(blob, filename);
      showToast({
        type: 'success',
        title: 'CSV Exported',
        message: `Downloaded ${filename} (${exportRows.length} rows).`,
      });
    } catch {
      showToast({
        type: 'error',
        title: 'CSV Export Failed',
        message: 'Unable to generate the CSV report file.',
      });
    }
  };

  const handleExportPdf = () => {
    if (exportRows.length === 0) {
      showToast({
        type: 'warning',
        title: 'Nothing to Export',
        message: 'No matching report records available for PDF export.',
      });
      return;
    }

    try {
      const blob = buildReportPdfBlob({
        title: activeReportMeta.label,
        filterSummary: buildFilterSummary(),
        headers: exportHeaders,
        rows: exportRows,
      });
      const filename = `gcdms-${selectedReport.replace(/_/g, '-')}-${new Date()
        .toISOString()
        .slice(0, 10)}.pdf`;

      triggerBlobDownload(blob, filename);
      showToast({
        type: 'success',
        title: 'PDF Exported',
        message: `Downloaded ${filename} (${exportRows.length} rows).`,
      });
    } catch {
      showToast({
        type: 'error',
        title: 'PDF Export Failed',
        message: 'Unable to generate the PDF report file.',
      });
    }
  };

  return (
    <>
      <ModernPageHeader
        eyebrow="Operational Reporting"
        title="Reports"
        subtitle="Select a predefined SRS report, apply relevant filters, preview results, and export to CSV or PDF."
        actions={
          <div className="d-flex flex-wrap align-items-center gap-2">
            <Tooltip content="Refresh current report data">
              <button
                type="button"
                className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm gcdms-btn--icon"
                aria-label="Refresh reports"
                onClick={() =>
                  showToast({
                    type: 'info',
                    title: 'Report Data Refreshed',
                    message: `${activeReportMeta.label} mock dataset reloaded.`,
                  })
                }
              >
                <RefreshCw size={15} aria-hidden="true" />
              </button>
            </Tooltip>
            <Tooltip
              content={
                rows.length === 0
                  ? 'No records available to export'
                  : `Download ${activeReportMeta.label} as CSV`
              }
            >
              <button
                type="button"
                className="btn btn-outline-primary gcdms-btn gcdms-btn--sm"
                disabled={rows.length === 0}
                onClick={handleExportCsv}
              >
                <FileSpreadsheet size={15} aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            </Tooltip>
            <Tooltip
              content={
                rows.length === 0
                  ? 'No records available to export'
                  : `Download ${activeReportMeta.label} as PDF`
              }
            >
              <button
                type="button"
                className="btn btn-primary gcdms-btn gcdms-btn--sm"
                disabled={rows.length === 0}
                onClick={handleExportPdf}
              >
                <FileText size={15} aria-hidden="true" />
                <span>Export PDF</span>
              </button>
            </Tooltip>
          </div>
        }
      />

      {/* Report Selection & Applicable Filters */}
      <div className="gcdms-card mb-4">
        <div className="gcdms-card__header">
          <div className="w-100">
            <div className="gcdms-form-label mb-2">Select Report</div>
            <div
              className="gcdms-tabs d-flex flex-wrap gap-1"
              role="tablist"
              aria-label="Predefined SRS Reports"
            >
              {REPORT_DEFINITIONS.map((rep) => (
                <button
                  key={rep.key}
                  type="button"
                  role="tab"
                  aria-selected={selectedReport === rep.key}
                  className={`gcdms-tab-btn ${selectedReport === rep.key ? 'is-active' : ''
                    }`}
                  onClick={() => handleReportSwitch(rep.key)}
                >
                  {rep.label}
                </button>
              ))}
            </div>
            <p
              className="mb-0 mt-2"
              style={{
                fontSize: 'var(--gcdms-text-sm)',
                color: 'var(--gcdms-ink-secondary)',
              }}
            >
              {activeReportMeta.description}
            </p>
          </div>
        </div>

        <div className="gcdms-card__body py-3">
          <div className="row g-3 align-items-start">
            {showFilter('fromDate') && (
              <div className="col-12 col-sm-6 col-lg-3">
                <FormField
                  id="rep-from-date"
                  label="From Date"
                  error={dateErrors.fromDate}
                  className="mb-0"
                >
                  <input
                    id="rep-from-date"
                    type="date"
                    max={filters.toDate || undefined}
                    className={`form-control gcdms-control ${dateErrors.fromDate ? 'is-invalid' : ''
                      }`}
                    value={filters.fromDate}
                    onChange={(e) =>
                      handleDateChange('fromDate', e.target.value)
                    }
                  />
                </FormField>
              </div>
            )}

            {showFilter('toDate') && (
              <div className="col-12 col-sm-6 col-lg-3">
                <FormField
                  id="rep-to-date"
                  label="To Date"
                  error={dateErrors.toDate}
                  className="mb-0"
                >
                  <input
                    id="rep-to-date"
                    type="date"
                    min={filters.fromDate || undefined}
                    className={`form-control gcdms-control ${dateErrors.toDate ? 'is-invalid' : ''
                      }`}
                    value={filters.toDate}
                    onChange={(e) => handleDateChange('toDate', e.target.value)}
                  />
                </FormField>
              </div>
            )}

            {showFilter('deliveryBoyId') && (
              <div className="col-12 col-sm-6 col-lg-3">
                <FormField
                  id="rep-delivery-boy"
                  label="Delivery Boy"
                  className="mb-0"
                >
                  <select
                    id="rep-delivery-boy"
                    className="form-select gcdms-control"
                    value={filters.deliveryBoyId}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        deliveryBoyId: e.target.value,
                      }))
                    }
                  >
                    <option value="all">All Delivery Boys</option>
                    {deliveryBoyOptions.map((boy) => (
                      <option key={boy.id} value={boy.id}>
                        {boy.name}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>
            )}

            {showFilter('consumer') && (
              <div className="col-12 col-sm-6 col-lg-3">
                <FormField
                  id="rep-consumer"
                  label="Consumer"
                  className="mb-0"
                >
                  <select
                    id="rep-consumer"
                    className="form-select gcdms-control"
                    value={filters.consumer}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        consumer: e.target.value,
                      }))
                    }
                  >
                    <option value="all">All Consumers</option>
                    {consumerOptions.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>
            )}

            <div className="col-12 col-sm-6 col-lg-3 ms-lg-auto d-flex align-items-end justify-content-lg-end pt-sm-4">
              <button
                type="button"
                className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
                disabled={!hasActiveFilters}
                onClick={handleResetFilters}
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>Reset Filters</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Report Summary Cards */}


      {/* Report Results Preview Grid */}
      <InteractiveDataTable
        title={activeReportMeta.label}
        subtitle={`Previewing ${rows.length} record${rows.length === 1 ? '' : 's'
          } (${buildFilterSummary()})`}
        columns={columns}
        data={rows}
        pageSize={8}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        emptyIcon={SearchX}
        emptyTitle={
          hasDateValidationError
            ? 'Invalid date range'
            : `No records for ${activeReportMeta.label}`
        }
        emptyMessage={
          hasDateValidationError
            ? 'Ensure From Date is not later than To Date to preview results.'
            : 'Try adjusting the report filters or reset filters to view all sample records.'
        }
        emptyAction={
          hasActiveFilters ? (
            <button
              type="button"
              className="btn btn-outline-primary gcdms-btn gcdms-btn--sm"
              onClick={handleResetFilters}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          ) : null
        }
        onRefresh={() =>
          showToast({
            type: 'info',
            title: 'Report Data Refreshed',
            message: `${activeReportMeta.label} mock dataset reloaded.`,
          })
        }
        toolbar={
          <>
            <Tooltip
              content={
                rows.length === 0
                  ? 'No records available to export'
                  : `Download ${activeReportMeta.label} as CSV`
              }
            >
              <button
                type="button"
                className="btn btn-outline-primary gcdms-btn gcdms-btn--sm"
                disabled={rows.length === 0}
                onClick={handleExportCsv}
              >
                <FileSpreadsheet size={14} aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            </Tooltip>
            <Tooltip
              content={
                rows.length === 0
                  ? 'No records available to export'
                  : `Download ${activeReportMeta.label} as PDF`
              }
            >
              <button
                type="button"
                className="btn btn-primary gcdms-btn gcdms-btn--sm"
                disabled={rows.length === 0}
                onClick={handleExportPdf}
              >
                <FileText size={14} aria-hidden="true" />
                <span>Export PDF</span>
              </button>
            </Tooltip>
          </>
        }
      />
    </>
  );
}
