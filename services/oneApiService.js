const axios = require("axios");
const { ONE_API_URL } = require("../config/constants");

/**
 * Gọi API ONE để lấy tracking data
 */
const searchOneTracking = async (trackingNumber) => {
  const headers = {
    accept: "application/json, text/plain, */*",
    "accept-language": "vi,en;q=0.9,en-US;q=0.8",
    "content-type": "application/json",
    origin: "https://ecomm.one-line.com",
    referer: "https://ecomm.one-line.com/",
    "user-agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0",
  };

  const payload = {
    page: 1,
    page_length: 10,
    filters: {
      search_text: trackingNumber,
      search_type: "ALL",
    },
    timestamp: Date.now(),
  };

  try {
    const response = await axios.post(ONE_API_URL, payload, { headers });

    if (response.data?.code === 1 && response.data?.data) {
      return response.data;
    }

    throw new Error(
      response.data?.message || "No data found for the provided tracking number"
    );
  } catch (error) {
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    if (error.message) {
      throw error;
    }
    throw new Error("Error calling ONE API");
  }
};

module.exports = {
  searchOneTracking,
};

