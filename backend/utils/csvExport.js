/**
 * Converts an array of flat objects into a CSV string. No external
 * dependency needed for this — RFC 4180 quoting (wrap in double quotes,
 * escape embedded quotes) is only a few lines.
 */
const toCsv = (rows, columns) => {
  const escapeCell = (value) => {
    if (value === null || value === undefined) return '';
    const str = String(value);
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const header = columns.map((c) => escapeCell(c.label)).join(',');
  const lines = rows.map((row) => columns.map((c) => escapeCell(c.value(row))).join(','));

  return [header, ...lines].join('\r\n');
};

module.exports = { toCsv };
