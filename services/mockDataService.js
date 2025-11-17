/**
 * Mock data service để test khi tàu chưa vận chuyển xong
 */
const getMockContainers = () => {
  return [
    {
      containerNo: "EGHU3350643",
      sizeType: "20'(SD)",
      currentStatus: "Onboard Vessel EVER GLORY",
      legs: [
        {
          vessel: "EVER CONQUEST",
          voyage: "123E",
          from: "HCMC",
          fromCode: "VNSGN",
          to: "HONG KONG",
          toCode: "HKHKG",
          etd: "2025-11-03",
          eta: "2025-11-05",
        },
        {
          vessel: "EVER GLORY",
          voyage: "045W",
          from: "HONG KONG",
          fromCode: "HKHKG",
          to: "LOS ANGELES",
          toCode: "USLAX",
          etd: "2025-11-10",
          eta: "2025-11-15",
        },
      ],
    },
    {
      containerNo: "TEMU9876543",
      sizeType: "40'(HC)",
      currentStatus: "Onboard Vessel EVER GLORY",
      legs: [
        {
          vessel: "EVER GLORY",
          voyage: "045W",
          from: "HONG KONG",
          fromCode: "HKHKG",
          to: "LOS ANGELES",
          toCode: "USLAX",
          etd: "2025-11-10",
          eta: "2025-11-15",
        },
      ],
    },
  ];
};

/**
 * Kiểm tra xem có nên dùng mock data không
 */
const shouldUseMockData = (billOfLading) => {
  const mockMode = process.env.MOCK_MODE === "true" || process.env.MOCK_MODE === "1";
  const mockBillOfLading = process.env.MOCK_BILL_OF_LADING || "MOCK123456789";
  return mockMode && billOfLading === mockBillOfLading;
};

module.exports = {
  getMockContainers,
  shouldUseMockData,
};
