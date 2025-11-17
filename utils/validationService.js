/**
 * Validate định dạng mã vận đơn (Bill of Lading)
 */
const validateBillOfLading = (billOfLading) => {
  if (!billOfLading || typeof billOfLading !== "string") {
    return {
      valid: false,
      message: "Tracking number cannot be empty",
    };
  }

  const trimmed = billOfLading.trim();

  if (trimmed.length === 0) {
    return {
      valid: false,
      message: "Tracking number cannot be empty",
    };
  }

  if (trimmed.length < 8 || trimmed.length > 20) {
    return {
      valid: false,
      message: "Tracking number must be between 8 and 20 characters",
    };
  }

  const validPattern = /^[A-Za-z0-9\-_]+$/;
  if (!validPattern.test(trimmed)) {
    return {
      valid: false,
      message: "Tracking number can only contain letters, numbers, and characters: - _",
    };
  }

  return {
    valid: true,
    message: "Tracking number is valid",
  };
};

/**
 * Validate tracking number dựa trên type
 */
const validateTrackingNumber = (trackingNumber, type = "bl") => {
  // ONE có thể có format khác, nhưng tạm thời dùng chung validation
  return validateBillOfLading(trackingNumber);
};

module.exports = {
  validateBillOfLading,
  validateTrackingNumber,
};
