# BL Tracking API

Node.js/Express.js API for automatically tracking bills of lading from ShipmentLink and ONE eCommerce.

## Installation

```bash
npm install
```

## Configuration

Create a `.env`:

```env
# Server Configuration
PORT=3000

# API URLs
SHIPMENTLINK_URL=https://ct.shipmentlink.com/servlet/TDB1_CargoTracking.do
ONE_API_URL=https://ecomm.one-line.com/api/v1/edh/containers/track-and-trace/search

# Browser Configuration
USER_AGENT=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36

# Mock Data Configuration
MOCK_MODE=false
MOCK_BILL_OF_LADING=MOCK123456789
```

## Running the Application

```bash
# Run in production mode
npm start

# Run in development mode (with nodemon)
npm run dev
```

Server will run at `http://localhost:3000`

## API Endpoints

### 1. Track by GET request

```
GET /api/tracking/:billOfLading?carrier=shipmentlink
```

**Parameters:**

- `billOfLading`: Bill of lading number (required)
- `carrier`: Carrier to track - `shipmentlink` (default) or `one` (optional)

**Examples:**

```bash
# Track from ShipmentLink (default)
curl http://localhost:3000/api/tracking/012345678900

# Track from ONE
curl http://localhost:3000/api/tracking/SGNFZ3839900?carrier=one
```

### 2. Track by POST request

```
POST /api/tracking
Content-Type: application/json

{
  "billOfLading": "012345678900",
  "type": "bl",  // "bl" (Bill of Lading), "container" or "booking" - only for shipmentlink
  "carrier": "shipmentlink"  // "shipmentlink" (default) or "one"
}
```

**Examples:**

```bash
# Track from ShipmentLink
curl -X POST http://localhost:3000/api/tracking \
  -H "Content-Type: application/json" \
  -d '{"billOfLading": "012345678900", "type": "bl", "carrier": "shipmentlink"}'

# Track from ONE
curl -X POST http://localhost:3000/api/tracking \
  -H "Content-Type: application/json" \
  -d '{"billOfLading": "SGNFZ3839900", "carrier": "one"}'
```

## Response

### Success Response

```json
{
  "success": true,
  "message": "Tracking successful",
  "billOfLading": "235501717133",
  "carrier": "shipmentlink",
  "containers": [
    {
      "containerNo": "EGHU3350643",
      "sizeType": "20'(SD)",
      "currentStatus": "Despatched by barge 1470 20251109 at HONG KONG (HK)",
      "legs": [
        {
          "vessel": "EVER GLORY",
          "voyage": "045W",
          "from": "HONG KONG",
          "fromCode": "HKHKG",
          "to": "LOS ANGELES",
          "toCode": "USLAX",
          "etd": "2025-11-10",
          "eta": "2025-11-15"
        }
      ]
    }
  ]
}
```

### Error Responses

#### 1. Validation Error (400)

When the bill of lading number format is invalid:

```json
{
  "success": false,
  "error": "Validation Error",
  "message": "Tracking number must be between 8 and 20 characters"
}
```

**Common validation errors:**

- Tracking number cannot be empty
- Invalid length (must be 8-20 characters)
- Contains invalid characters (only letters, numbers, `-`, `_` are allowed)

#### 2. Not Found Error (404)

When no data is found:

```json
{
  "success": false,
  "error": "Not Found",
  "message": "No data found for the provided tracking number"
}
```

#### 3. Server Error (500)

When a system error occurs:

```json
{
  "success": false,
  "error": "Internal Server Error",
  "message": "An unexpected error occurred"
}
```

## Project Structure

```
bl-tracking-api/
├── config/
│   └── constants.js          # Constants and configuration
├── services/
│   ├── browserService.js     # Browser and page management
│   ├── trackingService.js    # Tracking logic (supports both carriers)
│   ├── dataParserService.js  # Parse HTML from ShipmentLink
│   ├── oneApiService.js      # Direct API calls to ONE
│   ├── oneDataParserService.js # Parse response from ONE API
│   └── mockDataService.js    # Mock data for testing
├── utils/
│   ├── responseHelper.js     # Helper functions for responses
│   ├── validationService.js  # Tracking number format validation
│   ├── vesselParserService.js # Extract vessel name from current status
│   └── legsParserService.js  # Parse container moves/legs
├── controller/
│   └── trackingController.js # Request/response handling
├── routes/
│   └── tracking.js           # Route definitions
├── app.js                    # Express configuration
└── server.js                 # Server startup
```

## Mock Data Mode

To test with mock data, configure in the `.env` file:

```env
MOCK_MODE=true
MOCK_BILL_OF_LADING=MOCK123456789
```

Then call the API with the tracking number `MOCK123456789` to receive mock data.

## Vessel Name Extraction

The API automatically extracts vessel names from `currentStatus` using regex:

- Removes voyage numbers (e.g., "2008 251109CK", "1711-093N")
- Returns the vessel name in the `vesselName` field
- If it's not a vessel name (e.g., "Despatched by barge..."), `vesselName` will be `null`

## Alert Handling

The API automatically handles alert dialogs from ShipmentLink:

- Catches alert messages when tracking number format is invalid
- Catches alert messages when no data is found
- Returns appropriate error messages in English

## Notes

- The API uses Puppeteer to automate browser interactions
- On first run, Puppeteer will download Chromium (approximately 200MB)
- Processing time may take a few seconds due to browser opening and navigation
- Code has been optimized and separated into distinct modules for easy maintenance
- Supports multiple carriers: ShipmentLink (web scraping) and ONE (direct API)
