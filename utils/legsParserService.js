const cheerio = require("cheerio");
const { extractVesselName } = require("./vesselParserService");

/**
 * Parse Container Moves từ HTML để extract legs information
 */
const parseContainerMoves = ($, containerNo) => {
  const legs = [];

  const containerMovesTable = $("table.ec-table-sm")
    .filter((i, el) => {
      const headerText = $(el).find("td.ec-bg-theme-100").text().trim();
      return headerText.includes(`Container Moves : ${containerNo}`);
    })
    .first();

  if (containerMovesTable.length === 0) {
    return legs;
  }

  containerMovesTable.find("tbody tr").each((i, row) => {
    const $row = $(row);
    const cells = $row.find("td");

    if (cells.length < 2 || $row.find("th").length > 0) {
      return;
    }

    const dateText = cells.eq(0).text().trim();
    const moveText = cells.eq(1).text().trim();

    if (!dateText || !moveText) {
      return;
    }

    const leg = parseMoveText(moveText, dateText);
    if (leg) {
      legs.push(leg);
    }
  });

  return legs;
};

/**
 * Parse move text để extract thông tin leg
 */
const parseMoveText = (moveText, dateText) => {
  const leg = {
    vessel: null,
    voyage: null,
    from: null,
    fromCode: null,
    to: null,
    toCode: null,
    etd: null,
    eta: null,
  };

  if (!moveText) return null;

  const moveLower = moveText.toLowerCase();
  const parsedDate = parseDate(dateText);

  const vesselPattern = /(?:on|by)\s+([A-Z][A-Z\s]+?)\s+(\d+[\d\s\-]*[A-Z]*)/i;
  const vesselMatch = moveText.match(vesselPattern);

  if (vesselMatch) {
    const fullVesselText = vesselMatch[1] + " " + vesselMatch[2];
    leg.vessel = extractVesselName(fullVesselText) || vesselMatch[1].trim();

    const voyageText = vesselMatch[2].trim();
    if (voyageText) {
      leg.voyage = voyageText;
    }
  }

  // Pattern để extract location và country code
  // Ví dụ: "at HO CHI MINH (VN)" -> location: "HO CHI MINH", countryCode: "VN"
  const locationPattern = /at\s+([A-Z\s]+?)\s*\(([A-Z]{2})\)/i;
  const locationMatch = moveText.match(locationPattern);

  if (locationMatch) {
    const location = locationMatch[1].trim();
    const countryCode = locationMatch[2]; // Country code, có thể dùng làm mã cảng nếu không có mã riêng

    if (moveLower.includes("loaded") || moveLower.includes("received")) {
      leg.from = location;
      leg.fromCode = countryCode; // Tạm thời dùng country code, có thể cải thiện sau
      if (parsedDate) leg.etd = parsedDate;
    } else if (moveLower.includes("discharged") || moveLower.includes("despatched")) {
      leg.to = location;
      leg.toCode = countryCode; // Tạm thời dùng country code, có thể cải thiện sau
      if (parsedDate) leg.eta = parsedDate;
    }
  }

  if (leg.vessel) {
    return leg;
  }

  return null;
};

/**
 * Parse date từ format "NOV-09-2025" sang "2025-11-09"
 */
const parseDate = (dateText) => {
  if (!dateText) return null;

  const monthMap = {
    JAN: "01",
    FEB: "02",
    MAR: "03",
    APR: "04",
    MAY: "05",
    JUN: "06",
    JUL: "07",
    AUG: "08",
    SEP: "09",
    OCT: "10",
    NOV: "11",
    DEC: "12",
  };

  const datePattern = /([A-Z]{3})-(\d{2})-(\d{4})/;
  const match = dateText.match(datePattern);

  if (match) {
    const month = monthMap[match[1].toUpperCase()];
    const day = match[2];
    const year = match[3];

    if (month) {
      return `${year}-${month}-${day}`;
    }
  }

  return null;
};

module.exports = {
  parseContainerMoves,
  parseMoveText,
  parseDate,
};
