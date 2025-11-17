/**
 * Extract tên tàu từ current status
 */
const extractVesselName = (currentStatus) => {
  if (!currentStatus || typeof currentStatus !== "string") {
    return null;
  }

  const trimmed = currentStatus.trim();

  const skipPatterns = [
    /^despatched/i,
    /^loaded/i,
    /^discharged/i,
    /^received/i,
    /^empty/i,
    /^waiting/i,
  ];

  if (skipPatterns.some((pattern) => pattern.test(trimmed))) {
    return null;
  }

  const pattern1 = /^([A-Z][A-Z\s]+?)\s+(\d+[\d\s\-]*[A-Z]*)/i;
  const match1 = trimmed.match(pattern1);

  if (match1 && match1[1]) {
    const vesselName = match1[1].trim();
    const words = vesselName.split(/\s+/).filter((w) => w.length > 0);
    if (words.length >= 1 && vesselName.length <= 50 && vesselName.length >= 2) {
      return vesselName;
    }
  }

  const pattern2 = /^([A-Z][A-Z\s]+?)\s+\d/;
  const match2 = trimmed.match(pattern2);

  if (match2 && match2[1]) {
    const vesselName = match2[1].trim();
    const words = vesselName.split(/\s+/).filter((w) => w.length > 0);
    if (words.length >= 1 && vesselName.length >= 2 && vesselName.length <= 50) {
      return vesselName;
    }
  }

  return null;
};

module.exports = {
  extractVesselName,
};
