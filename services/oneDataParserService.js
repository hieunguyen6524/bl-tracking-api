/**
 * Parse ONE API response sang format chuẩn
 */
const parseOneResponse = (apiResponse) => {
  if (!apiResponse?.data?.length) {
    throw new Error("No data found for the provided tracking number");
  }

  const containers = apiResponse.data.map((item) => ({
    containerNo: item.containerNo || null,
    sizeType: item.containerTypeSize || null,
    currentStatus: item.latestEvent?.eventName || null,
    legs: parseLegs(item),
  }));

  return { containers };
};

/**
 * Parse legs từ ONE API data
 */
const parseLegs = (item) => {
  const { vesselVoyage, por, pod, cargoEvents = [] } = item;

  const vessel = vesselVoyage?.vesselName || null;
  const voyageNo = vesselVoyage?.voyageNo || null;
  const directionCode = vesselVoyage?.directionCode || "";
  const voyage = voyageNo && directionCode ? `${voyageNo}${directionCode}` : voyageNo || null;

  const from = por?.locationName || null;
  const fromCode = por?.code || null;
  const to = pod?.locationName || null;
  const toCode = pod?.code || null;

  // Parse ETD/ETA từ cargoEvents
  const sortedEvents = [...cargoEvents].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );

  const etd = sortedEvents[0]?.date ? formatDate(sortedEvents[0].date) : null;
  const eta = sortedEvents.length > 0 && sortedEvents[sortedEvents.length - 1]?.date
    ? formatDate(sortedEvents[sortedEvents.length - 1].date)
    : null;

  // Chỉ tạo leg nếu có thông tin
  if (!vessel && !from && !to) {
    return [];
  }

  return [
    {
      vessel,
      voyage,
      from,
      fromCode,
      to,
      toCode,
      etd,
      eta,
    },
  ];
};

/**
 * Format date từ ISO string sang YYYY-MM-DD
 */
const formatDate = (dateString) => {
  if (!dateString) return null;

  try {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  } catch (error) {
    return null;
  }
};

module.exports = {
  parseOneResponse,
};

