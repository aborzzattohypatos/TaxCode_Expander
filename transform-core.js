const REQUIRED_COLUMNS = [
  "code",
  "name",
  "vendorCountry",
  "recipientCountry",
  "itemsTaxRate",
  "category",
  "taxExemption",
  "dgCase",
];

const OUTPUT_COLUMNS = [...REQUIRED_COLUMNS];

const EU_COUNTRY_CODES = [
  "AT",
  "BE",
  "BG",
  "HR",
  "CY",
  "CZ",
  "DK",
  "EE",
  "FI",
  "FR",
  "DE",
  "GR",
  "HU",
  "IE",
  "IT",
  "LV",
  "LT",
  "LU",
  "MT",
  "NL",
  "PL",
  "PT",
  "RO",
  "SK",
  "SI",
  "ES",
  "SE",
];

const ALL_COUNTRY_CODES = [
  "AF",
  "AL",
  "DZ",
  "AD",
  "AO",
  "AG",
  "AR",
  "AM",
  "AU",
  "AT",
  "AZ",
  "BS",
  "BH",
  "BD",
  "BB",
  "BY",
  "BE",
  "BZ",
  "BJ",
  "BT",
  "BO",
  "BA",
  "BW",
  "BR",
  "BN",
  "BG",
  "BF",
  "BI",
  "CV",
  "KH",
  "CM",
  "CA",
  "CF",
  "TD",
  "CL",
  "CN",
  "CO",
  "KM",
  "CG",
  "CD",
  "CR",
  "CI",
  "HR",
  "CU",
  "CY",
  "CZ",
  "DK",
  "DJ",
  "DM",
  "DO",
  "EC",
  "EG",
  "SV",
  "GQ",
  "ER",
  "EE",
  "SZ",
  "ET",
  "FJ",
  "FI",
  "FR",
  "GA",
  "GM",
  "GE",
  "DE",
  "GH",
  "GR",
  "GD",
  "GT",
  "GN",
  "GW",
  "GY",
  "HT",
  "HN",
  "HU",
  "IS",
  "IN",
  "ID",
  "IR",
  "IQ",
  "IE",
  "IL",
  "IT",
  "JM",
  "JP",
  "JO",
  "KZ",
  "KE",
  "KI",
  "KP",
  "KR",
  "KW",
  "KG",
  "LA",
  "LV",
  "LB",
  "LS",
  "LR",
  "LY",
  "LI",
  "LT",
  "LU",
  "MG",
  "MW",
  "MY",
  "MV",
  "ML",
  "MT",
  "MH",
  "MR",
  "MU",
  "MX",
  "FM",
  "MD",
  "MC",
  "MN",
  "ME",
  "MA",
  "MZ",
  "MM",
  "NA",
  "NR",
  "NP",
  "NL",
  "NZ",
  "NI",
  "NE",
  "NG",
  "MK",
  "NO",
  "OM",
  "PK",
  "PW",
  "PA",
  "PG",
  "PY",
  "PE",
  "PH",
  "PL",
  "PT",
  "QA",
  "RO",
  "RU",
  "RW",
  "KN",
  "LC",
  "VC",
  "WS",
  "SM",
  "ST",
  "SA",
  "SN",
  "RS",
  "SC",
  "SL",
  "SG",
  "SK",
  "SI",
  "SB",
  "SO",
  "ZA",
  "SS",
  "ES",
  "LK",
  "SD",
  "SR",
  "SE",
  "CH",
  "SY",
  "TW",
  "TJ",
  "TZ",
  "TH",
  "TL",
  "TG",
  "TO",
  "TT",
  "TN",
  "TR",
  "TM",
  "TV",
  "UG",
  "UA",
  "AE",
  "GB",
  "US",
  "UY",
  "UZ",
  "VU",
  "VE",
  "VN",
  "YE",
  "ZM",
  "ZW",
  "PS",
  "VA",
];

const NON_EU_COUNTRY_CODES = ALL_COUNTRY_CODES.filter(
  (countryCode) => !EU_COUNTRY_CODES.includes(countryCode),
);

function parseDelimitedTable(rawInput) {
  const normalizedInput = rawInput.replace(/\r\n/g, "\n").trim();

  if (!normalizedInput) {
    return { headers: [], rows: [] };
  }

  const lines = normalizedInput.split("\n").filter((line) => line.trim() !== "");
  const headers = splitRow(lines[0]);
  const rows = lines.slice(1).map((line) => splitRow(line, headers.length));

  return { headers, rows };
}

function splitRow(line, columnCount) {
  const cells = line.split("\t").map((cell) => cell.trim());

  if (typeof columnCount !== "number") {
    return cells;
  }

  if (cells.length >= columnCount) {
    return cells.slice(0, columnCount);
  }

  return [...cells, ...Array.from({ length: columnCount - cells.length }, () => "")];
}

function normalizeValueList(value) {
  const source = `${value ?? ""}`.trim();

  if (!source) {
    return [""];
  }

  const separator = source.includes(";") ? ";" : ",";

  return source
    .split(separator)
    .map((part) => part.trim())
    .filter((part) => part !== "");
}

function normalizeVendorCountryList(value) {
  const source = `${value ?? ""}`.trim();

  if (!source) {
    return [""];
  }

  if (source.includes(";")) {
    return source
      .split(";")
      .map((part) => part.trim())
      .filter((part) => part !== "");
  }

  if (/^EU\b.*\b(exkl\.?|excl\.?|excluding)\b/i.test(source)) {
    return [source];
  }

  return source
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part !== "");
}

function expandEuVariant(entry) {
  const match = entry.match(/^EU\b(?:\s+(?:exkl\.?|excl\.?|excluding)\s+(.+))?$/i);

  if (!match) {
    return null;
  }

  const excludedCodes = (match[1] || "")
    .split(",")
    .map((part) => part.trim().toUpperCase())
    .filter((part) => /^[A-Z]{2}$/.test(part));

  return EU_COUNTRY_CODES.filter((countryCode) => !excludedCodes.includes(countryCode));
}

function expandVendorCountries(value) {
  return normalizeVendorCountryList(value).flatMap((entry) => {
    const normalized = entry.trim().toUpperCase().replace(/\s+/g, " ");
    const euExpansion = expandEuVariant(entry.trim());

    if (euExpansion) {
      return euExpansion;
    }

    if (normalized === "EU") {
      return EU_COUNTRY_CODES;
    }

    if (normalized === "NON-EU" || normalized === "NON EU" || normalized === "NONEU") {
      return NON_EU_COUNTRY_CODES;
    }

    return [entry];
  });
}

function normalizeBooleanValue(value) {
  const normalized = `${value ?? ""}`.trim().toLowerCase();

  if (normalized === "true" || normalized === "false") {
    return normalized;
  }

  return `${value ?? ""}`.trim();
}

function normalizeTaxRateValue(value) {
  const trimmed = `${value ?? ""}`.trim();

  if (trimmed === "0.00" || trimmed === "0.0") {
    return "0";
  }

  return trimmed;
}

function validateHeaders(headers) {
  for (const column of REQUIRED_COLUMNS) {
    if (!headers.includes(column)) {
      throw new Error(`Missing required column: ${column}`);
    }
  }
}

function transformRows(rawInput) {
  const { headers, rows } = parseDelimitedTable(rawInput);

  if (headers.length === 0) {
    throw new Error("Please paste input data with a header row.");
  }

  validateHeaders(headers);

  const columnIndex = new Map(headers.map((header, index) => [header, index]));
  const implementationIndex = columnIndex.get("to be implemented");

  let skippedRows = 0;
  let processedRows = 0;
  const outputRows = [];

  for (const row of rows) {
    if (row.every((cell) => cell === "")) {
      continue;
    }

    processedRows += 1;

    if (typeof implementationIndex === "number") {
      const marker = `${row[implementationIndex] ?? ""}`.trim().toLowerCase();

      if (marker !== "yes") {
        skippedRows += 1;
        continue;
      }
    }

    const baseRecord = Object.fromEntries(
      OUTPUT_COLUMNS.map((column) => [column, row[columnIndex.get(column)] ?? ""]),
    );

    baseRecord.taxExemption = normalizeBooleanValue(baseRecord.taxExemption);
    baseRecord.dgCase = normalizeBooleanValue(baseRecord.dgCase);
    baseRecord.itemsTaxRate = normalizeTaxRateValue(baseRecord.itemsTaxRate);

    const vendorCountries = expandVendorCountries(baseRecord.vendorCountry);
    const recipientCountries = normalizeValueList(baseRecord.recipientCountry);
    const categories = normalizeValueList(baseRecord.category);

    for (const category of categories) {
      for (const vendorCountry of vendorCountries) {
        for (const recipientCountry of recipientCountries) {
          outputRows.push({
            ...baseRecord,
            vendorCountry,
            recipientCountry,
            category,
          });
        }
      }
    }
  }

  return {
    outputColumns: OUTPUT_COLUMNS,
    outputRows,
    summary: {
      inputRowsProcessed: processedRows,
      outputRowsGenerated: outputRows.length,
      skippedRows,
    },
  };
}

function rowsToTsv(columns, rows) {
  return [columns.join("\t"), ...rows.map((row) => columns.map((column) => row[column] ?? "").join("\t"))].join(
    "\n",
  );
}

function rowsToCsv(columns, rows) {
  const escapeValue = (value) => {
    const text = `${value ?? ""}`;

    if (/[",\n]/.test(text)) {
      return `"${text.replaceAll('"', '""')}"`;
    }

    return text;
  };

  return [columns.join(","), ...rows.map((row) => columns.map((column) => escapeValue(row[column])).join(","))].join(
    "\n",
  );
}

window.taxCodeTransform = {
  REQUIRED_COLUMNS,
  OUTPUT_COLUMNS,
  parseDelimitedTable,
  transformRows,
  rowsToTsv,
  rowsToCsv,
};
