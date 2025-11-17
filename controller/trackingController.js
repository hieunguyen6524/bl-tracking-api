const trackingService = require("../services/trackingService");
const responseHelper = require("../utils/responseHelper");
const { validateTrackingNumber } = require("../utils/validationService");

/**
 * Xác định carrier name từ carrier option
 */
const getCarrierName = (carrier) => {
  const carrierLower = carrier.toLowerCase();
  return carrierLower === "one" || carrierLower === "one-line" ? "ONE" : "shipmentlink";
};

/**
 * Tra cứu vận đơn qua GET request
 */
const trackBillOfLading = async (req, res) => {
  const { billOfLading } = req.params;
  const { carrier = "shipmentlink" } = req.query; // Lấy carrier từ query param

  if (!billOfLading) {
    return responseHelper.validationError(
      res,
      "Please provide the bill of lading number"
    );
  }

  // Validate định dạng mã vận đơn
  const validation = validateTrackingNumber(billOfLading, "bl");
  if (!validation.valid) {
    return responseHelper.validationError(res, validation.message);
  }

  try {
    const result = await trackingService.trackShipment(billOfLading, "bl", carrier);

    return responseHelper.successResponse(
      res,
      {
        billOfLading: result.trackingNumber,
        carrier: getCarrierName(carrier),
        containers: result.containers,
      },
      "Tracking successful"
    );
  } catch (error) {
    if (error.message && (error.message.includes("Not found") || error.message.includes("No data found") || error.message.includes("No container"))) {
      return responseHelper.notFoundError(res, error.message);
    }
    return responseHelper.serverError(res, error);
  }
};

/**
 * Tra cứu vận đơn qua POST request
 */
const trackBillOfLadingPost = async (req, res) => {
  const { billOfLading, type = "bl", carrier = "shipmentlink" } = req.body;

  if (!billOfLading) {
    return responseHelper.validationError(
      res,
      "Please provide the bill of lading number (billOfLading) in the request body"
    );
  }

  // Validate định dạng mã vận đơn
  const validation = validateTrackingNumber(billOfLading, type);
  if (!validation.valid) {
    return responseHelper.validationError(res, validation.message);
  }

  try {
    const result = await trackingService.trackShipment(billOfLading, type, carrier);

    return responseHelper.successResponse(
      res,
      {
        billOfLading: result.trackingNumber,
        carrier: getCarrierName(carrier),
        containers: result.containers,
      },
      "Tracking successful"
    );
  } catch (error) {
    if (error.message && (error.message.includes("Not found") || error.message.includes("No data found") || error.message.includes("No container"))) {
      return responseHelper.notFoundError(res, error.message);
    }
    return responseHelper.serverError(res, error);
  }
};

module.exports = {
  trackBillOfLading,
  trackBillOfLadingPost,
};
