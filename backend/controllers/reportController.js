const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { toCsv } = require('../utils/csvExport');
const logAction = require('../utils/audit');

const Player = require('../models/Player');
const Team = require('../models/Team');
const Auction = require('../models/Auction');
const Registration = require('../models/Registration');

const SUPPORTED_FORMATS = ['pdf', 'xlsx', 'csv'];

const validateFormat = (format) => {
  const f = (format || 'pdf').toLowerCase();
  if (!SUPPORTED_FORMATS.includes(f)) {
    throw new ApiError(400, `Unsupported export format '${format}'. Use one of: ${SUPPORTED_FORMATS.join(', ')}.`);
  }
  return f;
};

/** Streams a simple tabular PDF: title, generated-at timestamp, then a text table. */
const streamPdfTable = (res, { title, columns, rows, filename }) => {
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}.pdf"`);

  const doc = new PDFDocument({ margin: 40, size: 'A4', layout: columns.length > 5 ? 'landscape' : 'portrait' });
  doc.pipe(res);

  doc.fontSize(18).text(title, { align: 'center' });
  doc.moveDown(0.3);
  doc.fontSize(9).fillColor('#64748b').text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
  doc.moveDown(1);
  doc.fillColor('#000');

  const colWidth = (doc.page.width - doc.page.margins.left - doc.page.margins.right) / columns.length;
  const rowHeight = 20;

  const drawRow = (values, y, isHeader = false) => {
    doc.font(isHeader ? 'Helvetica-Bold' : 'Helvetica').fontSize(9);
    values.forEach((val, i) => {
      doc.text(String(val ?? ''), doc.page.margins.left + i * colWidth, y, {
        width: colWidth - 6,
        ellipsis: true,
      });
    });
  };

  let y = doc.y;
  drawRow(columns.map((c) => c.label), y, true);
  y += rowHeight;
  doc
    .moveTo(doc.page.margins.left, y - 4)
    .lineTo(doc.page.width - doc.page.margins.right, y - 4)
    .strokeColor('#cbd5e1')
    .stroke();

  rows.forEach((row) => {
    if (y > doc.page.height - doc.page.margins.bottom - rowHeight) {
      doc.addPage();
      y = doc.page.margins.top;
    }
    drawRow(
      columns.map((c) => c.value(row)),
      y
    );
    y += rowHeight;
  });

  doc.end();
};

const streamXlsx = async (res, { title, columns, rows, filename }) => {
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  res.setHeader('Content-Disposition', `attachment; filename="${filename}.xlsx"`);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Player Live Auction System';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet(title.slice(0, 31));
  sheet.columns = columns.map((c) => ({ header: c.label, key: c.key, width: c.width || 20 }));
  sheet.getRow(1).font = { bold: true };
  sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };

  rows.forEach((row) => {
    const rowData = {};
    columns.forEach((c) => {
      rowData[c.key] = c.value(row);
    });
    sheet.addRow(rowData);
  });

  await workbook.xlsx.write(res);
  res.end();
};

const streamCsv = (res, { columns, rows, filename }) => {
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
  res.send(toCsv(rows, columns));
};

const emit = async (res, format, payload) => {
  if (format === 'pdf') return streamPdfTable(res, payload);
  if (format === 'xlsx') return streamXlsx(res, payload);
  return streamCsv(res, payload);
};

/**
 * @desc    Export a report of all players (with role, base price, sale status)
 * @route   GET /api/v1/reports/players?format=pdf|xlsx|csv
 * @access  Private (Manager/Admin)
 */
const exportPlayersReport = asyncHandler(async (req, res) => {
  const format = validateFormat(req.query.format);

  const players = await Player.find()
    .populate('user', 'name email phone')
    .sort({ createdAt: -1 });

  const registrations = await Registration.find().populate('soldTeam', 'name');
  const registrationByPlayer = new Map(registrations.map((r) => [String(r.player), r]));

  const columns = [
    { key: 'name', label: 'Name', width: 22, value: (p) => p.user?.name || '—' },
    { key: 'email', label: 'Email', width: 28, value: (p) => p.user?.email || '—' },
    { key: 'role', label: 'Role', width: 14, value: (p) => p.role },
    { key: 'basePrice', label: 'Base Price', width: 14, value: (p) => p.basePrice },
    {
      key: 'status',
      label: 'Auction Status',
      width: 16,
      value: (p) => registrationByPlayer.get(String(p._id))?.auctionStatus || 'Not Registered',
    },
    {
      key: 'soldPrice',
      label: 'Sold Price',
      width: 14,
      value: (p) => registrationByPlayer.get(String(p._id))?.soldPrice || '—',
    },
    {
      key: 'team',
      label: 'Team',
      width: 20,
      value: (p) => registrationByPlayer.get(String(p._id))?.soldTeam?.name || '—',
    },
  ];

  await logAction({
    actor: req.user._id,
    action: 'EXPORT_PLAYERS_REPORT',
    entityType: 'Report',
    entityId: req.user._id,
    details: { format },
    ipAddress: req.ip,
  });

  await emit(res, format, { title: 'Player Report', columns, rows: players, filename: 'player-report' });
});

/**
 * @desc    Export a report of all teams (budget, spend, squad size)
 * @route   GET /api/v1/reports/teams?format=pdf|xlsx|csv
 * @access  Private (Manager/Admin)
 */
const exportTeamsReport = asyncHandler(async (req, res) => {
  const format = validateFormat(req.query.format);

  const teams = await Team.find({ isDeleted: false }).populate('tournament', 'name').sort({ createdAt: -1 });

  const columns = [
    { key: 'name', label: 'Team', width: 22, value: (t) => t.name },
    { key: 'tournament', label: 'Tournament', width: 24, value: (t) => t.tournament?.name || '—' },
    { key: 'owner', label: 'Owner', width: 18, value: (t) => t.owner || '—' },
    { key: 'budget', label: 'Total Budget', width: 14, value: (t) => t.budget },
    { key: 'spent', label: 'Spent', width: 14, value: (t) => t.budget - t.remainingBudget },
    { key: 'remaining', label: 'Remaining', width: 14, value: (t) => t.remainingBudget },
    { key: 'squadSize', label: 'Squad Size', width: 12, value: (t) => t.players.length },
  ];

  await logAction({
    actor: req.user._id,
    action: 'EXPORT_TEAMS_REPORT',
    entityType: 'Report',
    entityId: req.user._id,
    details: { format },
    ipAddress: req.ip,
  });

  await emit(res, format, { title: 'Team Report', columns, rows: teams, filename: 'team-report' });
});

/**
 * @desc    Export a report for a single auction (sold/unsold players, revenue)
 * @route   GET /api/v1/reports/auctions/:id?format=pdf|xlsx|csv
 * @access  Private (Manager/Admin)
 */
const exportAuctionReport = asyncHandler(async (req, res) => {
  const format = validateFormat(req.query.format);

  const auction = await Auction.findById(req.params.id)
    .populate('tournament', 'name')
    .populate({
      path: 'soldPlayers.registration',
      populate: { path: 'player', populate: { path: 'user', select: 'name' } },
    })
    .populate('soldPlayers.team', 'name')
    .populate({
      path: 'unsoldPlayers',
      populate: { path: 'player', populate: { path: 'user', select: 'name' } },
    });

  if (!auction) throw new ApiError(404, 'Auction not found.');

  const rows = [
    ...auction.soldPlayers.map((sp) => ({
      name: sp.registration?.player?.user?.name || '—',
      outcome: 'Sold',
      team: sp.team?.name || '—',
      price: sp.price,
    })),
    ...auction.unsoldPlayers.map((reg) => ({
      name: reg.player?.user?.name || '—',
      outcome: 'Unsold',
      team: '—',
      price: '—',
    })),
  ];

  const columns = [
    { key: 'name', label: 'Player', width: 24, value: (r) => r.name },
    { key: 'outcome', label: 'Outcome', width: 14, value: (r) => r.outcome },
    { key: 'team', label: 'Team', width: 20, value: (r) => r.team },
    { key: 'price', label: 'Sold Price', width: 14, value: (r) => r.price },
  ];

  await logAction({
    actor: req.user._id,
    action: 'EXPORT_AUCTION_REPORT',
    entityType: 'Report',
    entityId: auction._id,
    details: { format },
    ipAddress: req.ip,
  });

  await emit(res, format, {
    title: `Auction Report — ${auction.tournament?.name || auction.name}`,
    columns,
    rows,
    filename: `auction-report-${auction._id}`,
  });
});

module.exports = { exportPlayersReport, exportTeamsReport, exportAuctionReport };
