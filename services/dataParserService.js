const cheerio = require("cheerio");
const { extractVesselName } = require("../utils/vesselParserService");
const { parseContainerMoves } = require("../utils/legsParserService");

const parseTrackingResults = (html) => {
  const $ = cheerio.load(html, {
    decodeEntities: false,
    lowerCaseAttributeNames: false,
  });

  // Kiểm tra xem có thông báo lỗi không tìm thấy dữ liệu
  const errorMessages = [
    "no data found",
    "no record found",
    "not found",
    "invalid",
    "invalid b/l",
    "invalid container",
    "invalid booking",
    "no information",
    "no result",
    "record not found",
    "data not found",
  ];

  const pageText = $("body").text().toLowerCase();
  const hasError = errorMessages.some((msg) =>
    pageText.includes(msg.toLowerCase())
  );

  // Kiểm tra thêm các class hoặc id thường dùng cho error message
  const errorSelectors = [
    ".error",
    ".error-message",
    "#error",
    ".alert-danger",
    ".warning",
  ];

  const hasErrorSelector = errorSelectors.some((selector) => {
    const element = $(selector);
    return element.length > 0 && element.text().trim().length > 0;
  });

  if (hasError || hasErrorSelector) {
    throw new Error("No data found for the provided tracking number");
  }

  // Tìm bảng "Container(s) information on B/L and Current Status" - tối ưu selector
  const containerTable = $("table.ec-table-sm")
    .has(
      "td.ec-bg-theme-100:contains('Container(s) information on B/L and Current Status')"
    )
    .first();

  if (containerTable.length === 0) {
    throw new Error(
      "No container information found for the provided tracking number"
    );
  }

  const containers = extractContainers($, containerTable);

  if (containers.length === 0) {
    throw new Error("No container data found for the provided tracking number");
  }

  return {
    containers,
  };
};

const extractContainers = ($, containerTable) => {
  const containers = [];
  const rows = containerTable.find("tbody tr");

  rows.each((i, row) => {
    const $row = $(row);

    const className = $row.attr("class") || "";
    if (className.includes("###-title") || $row.find("th").length > 0) {
      return;
    }

    const cells = $row.find("td");
    if (cells.length < 9) return;

    const containerNo = cells.eq(0).text().trim();
    if (!containerNo) return;

    const sizeTypeCell = cells.eq(1);
    const currentStatus = cells.eq(7).text().trim();

    const legs = parseContainerMoves($, containerNo);

    // Format response
    containers.push({
      containerNo,
      sizeType: sizeTypeCell.text().trim() || null,
      currentStatus: currentStatus || null,
      legs: legs.length > 0 ? legs : [],
    });
  });

  return containers;
};

module.exports = {
  parseTrackingResults,
};
