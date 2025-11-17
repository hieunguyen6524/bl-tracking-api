module.exports = {
  TRACKING_URL: process.env.SHIPMENTLINK_URL || "https://ct.shipmentlink.com/servlet/TDB1_CargoTracking.do",
  ONE_API_URL: process.env.ONE_API_URL || "https://ecomm.one-line.com/api/v1/edh/containers/track-and-trace/search",
  
  USER_AGENT: process.env.USER_AGENT || "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  
  BROWSER_ARGS: [
    "--no-sandbox",
    "--disable-setuid-sandbox",
    "--disable-dev-shm-usage",
    "--disable-accelerated-2d-canvas",
    "--disable-gpu",
  ],
  
  TIMEOUTS: {
    PAGE_LOAD: 30000,
    ELEMENT_WAIT: 10000,
    NAVIGATION: 30000,
  },
  
  SELECTORS: {
    RADIO_BL: "#s_bl",
    RADIO_CONTAINER: "#s_cntr",
    RADIO_BOOKING: "#s_bk",
    INPUT_NO: "#NO",
    SUBMIT_BUTTON: 'input[type="button"][value="Submit"]',
  },
  
  TRACKING_TYPES: {
    BL: "bl",
    CONTAINER: "container",
    CONTAINER_ALT: "cntr",
    BOOKING: "booking",
    BOOKING_ALT: "bk",
  },
  
  SUBMIT_PARAMS: {
    PARAM1: 13,
    PARAM2: 2,
  },
};

