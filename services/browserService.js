const puppeteer = require("puppeteer");
const {
  BROWSER_ARGS,
  USER_AGENT,
  TIMEOUTS,
  TRACKING_URL,
} = require("../config/constants");

/**
 * Tạo và cấu hình browser mới với tối ưu hiệu năng
 */
const createBrowser = async () => {
  return await puppeteer.launch({
    headless: "new",
    args: BROWSER_ARGS,
  });
};

/**
 * Tạo và cấu hình page mới với tối ưu hiệu năng
 */
const createPage = async (browser) => {
  const page = await browser.newPage();

  await page.setRequestInterception(true);
  page.on("request", (req) => {
    const resourceType = req.resourceType();
    if (["image", "font", "media"].includes(resourceType)) {
      req.abort();
    } else {
      req.continue();
    }
  });

  await page.setUserAgent(USER_AGENT);

  return page;
};

/**
 * Điều hướng đến trang tracking với tối ưu
 */
const navigateToTrackingPage = async (page) => {
  await page.goto(TRACKING_URL, {
    waitUntil: "domcontentloaded",
    timeout: TIMEOUTS.PAGE_LOAD,
  });
};

/**
 * Đóng browser an toàn
 */
const closeBrowser = async (browser) => {
  if (browser) {
    try {
      await browser.close();
    } catch (error) {
      console.error("Lỗi khi đóng browser:", error);
    }
  }
};

module.exports = {
  createBrowser,
  createPage,
  navigateToTrackingPage,
  closeBrowser,
};
