const {
  SELECTORS,
  TRACKING_TYPES,
  SUBMIT_PARAMS,
  TIMEOUTS,
} = require("../config/constants");
const {
  createBrowser,
  createPage,
  navigateToTrackingPage,
  closeBrowser,
} = require("./browserService");
const { parseTrackingResults } = require("./dataParserService");
const { getMockContainers, shouldUseMockData } = require("./mockDataService");
const { searchOneTracking } = require("./oneApiService");
const { parseOneResponse } = require("./oneDataParserService");

/**
 * Lấy selector radio button dựa trên type
 */
const getRadioSelector = (type) => {
  switch (type) {
    case TRACKING_TYPES.CONTAINER:
    case TRACKING_TYPES.CONTAINER_ALT:
      return SELECTORS.RADIO_CONTAINER;
    case TRACKING_TYPES.BOOKING:
    case TRACKING_TYPES.BOOKING_ALT:
      return SELECTORS.RADIO_BOOKING;
    default:
      return SELECTORS.RADIO_BL;
  }
};

/**
 * Chờ form load và chọn loại tra cứu
 */
const selectTrackingType = async (page, type = TRACKING_TYPES.BL) => {
  const radioSelector = getRadioSelector(type);

  // Chờ input field xuất hiện
  await page.waitForSelector(SELECTORS.INPUT_NO, {
    visible: true,
    timeout: TIMEOUTS.ELEMENT_WAIT,
  });

  // Chờ và click radio button
  await page.waitForSelector(radioSelector, {
    visible: true,
    timeout: TIMEOUTS.ELEMENT_WAIT,
  });
  await page.click(radioSelector);
};

/**
 * Điền mã vận đơn vào form - tối ưu
 */
const fillTrackingNumber = async (page, trackingNumber) => {
  // Dùng evaluate để set value trực tiếp, nhanh hơn type
  await page.evaluate(
    (selector, value) => {
      const input = document.querySelector(selector);
      if (input) {
        input.value = value;
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }
    },
    SELECTORS.INPUT_NO,
    trackingNumber
  );
};

/**
 * Submit form - tối ưu với xử lý alert
 */
const submitForm = async (page) => {
  // Chờ hàm frmSubmit có sẵn với timeout ngắn hơn
  await page.waitForFunction(() => typeof frmSubmit === "function", {
    timeout: 5000,
  });

  // Biến để lưu dialog message
  let dialogMessage = null;

  // Setup dialog listener trước khi submit
  const dialogHandler = async (dialog) => {
    dialogMessage = dialog.message();
    await dialog.accept();
  };
  page.once("dialog", dialogHandler);

  // Submit form (không chờ navigation ngay vì alert có thể block)
  // Nếu có alert trong evaluate, nó sẽ block và trigger dialog event
  await page.evaluate(
    (param1, param2) => frmSubmit(param1, param2),
    SUBMIT_PARAMS.PARAM1,
    SUBMIT_PARAMS.PARAM2
  );

  // Nếu có alert, dialog đã được accept và dialogMessage đã được set
  // Throw error với message từ alert
  if (dialogMessage) {
    throw new Error(dialogMessage);
  }

  // Nếu không có alert, chờ navigation
  await page.waitForNavigation({
    waitUntil: "domcontentloaded",
    timeout: TIMEOUTS.NAVIGATION,
  });
};

/**
 * Lấy kết quả từ trang và parse dữ liệu - tối ưu
 */
const extractResults = async (page) => {
  // Chỉ lấy HTML, không cần title và url
  const html = await page.content();
  return parseTrackingResults(html);
};

/**
 * Tra cứu vận đơn từ ONE API
 */
const trackOneShipment = async (trackingNumber) => {
  const apiResponse = await searchOneTracking(trackingNumber);
  const parsedData = parseOneResponse(apiResponse);

  return {
    success: true,
    trackingNumber,
    ...parsedData,
  };
};

/**
 * Tra cứu vận đơn từ ShipmentLink (scraping)
 */
const trackShipmentLinkShipment = async (trackingNumber, type = TRACKING_TYPES.BL) => {
  if (shouldUseMockData(trackingNumber)) {
    return {
      success: true,
      trackingNumber,
      type,
      containers: getMockContainers(),
    };
  }

  let browser = null;

  try {
    // Khởi tạo browser và page
    browser = await createBrowser();
    const page = await createPage(browser);

    // Điều hướng đến trang tracking
    await navigateToTrackingPage(page);

    // Chọn loại tra cứu
    await selectTrackingType(page, type);

    // Điền mã vận đơn
    await fillTrackingNumber(page, trackingNumber);

    // Submit form
    await submitForm(page);

    // Lấy kết quả
    const results = await extractResults(page);

    // Đóng browser
    await closeBrowser(browser);

    return {
      success: true,
      trackingNumber,
      type,
      ...results,
    };
  } catch (error) {
    // Đảm bảo đóng browser nếu có lỗi
    await closeBrowser(browser);
    throw error;
  }
};

/**
 * Tra cứu vận đơn chính - hỗ trợ cả 2 carrier
 */
const trackShipment = async (trackingNumber, type = TRACKING_TYPES.BL, carrier = "shipmentlink") => {
  const carrierLower = carrier.toLowerCase();

  if (carrierLower === "one" || carrierLower === "one-line") {
    return trackOneShipment(trackingNumber);
  }

  return trackShipmentLinkShipment(trackingNumber, type);
};

module.exports = {
  trackShipment,
};
