# Tax Code Combination Expander

A small browser-based tool for expanding compact tax-code configuration rows into a normalized list of tax-code combinations.

The app is designed for tax-rule tables copied from Excel or Google Sheets, where fields such as `vendorCountry`, `recipientCountry`, or `category` may contain multiple values in a single cell.

## What It Does

The tool:

- accepts pasted tabular input
- validates the required columns
- expands multi-value fields into all combinations
- filters rows based on the `to be implemented` column when present
- shows the transformed result in a browser table
- allows copying the result as tab-separated text
- allows downloading the result as CSV

## Supported Input Columns

Required columns:

```text
code
name
vendorCountry
recipientCountry
itemsTaxRate
category
taxExemption
dgCase
```

Optional columns:

```text
Kommentar
to be implemented
```

Output columns:

```text
code
name
vendorCountry
recipientCountry
itemsTaxRate
category
taxExemption
dgCase
```

`Kommentar` and `to be implemented` are input-only and are not included in the output.

## Main Transformation Rules

### 1. Multi-value expansion

The tool expands combinations across:

```text
vendorCountry × recipientCountry × category
```

Example input row:

```text
20	Vorsteuerfrei	CH, LI	CH	0.00	service, goods	false	false
```

Example output rows:

```text
20	Vorsteuerfrei	CH	CH	0	service	false	false
20	Vorsteuerfrei	LI	CH	0	service	false	false
20	Vorsteuerfrei	CH	CH	0	goods	false	false
20	Vorsteuerfrei	LI	CH	0	goods	false	false
```

### 2. Separator handling

Default behavior:

- if a field contains `;`, it is split by semicolon
- otherwise it is split by comma
- whitespace is trimmed around each value

This prevents values such as:

```text
EU exkl. CH, LI; NON-EU
```

from being split incorrectly.

### 3. `to be implemented` filtering

If the input contains a `to be implemented` column:

- only rows with `yes` are processed
- comparison is case-insensitive
- rows with empty values, `no`, or anything else are skipped

If the column is missing, all rows are processed.

### 4. Boolean normalization

The output normalizes:

```text
TRUE  -> true
FALSE -> false
```

for:

- `taxExemption`
- `dgCase`

### 5. Tax rate normalization

The output normalizes zero tax values:

```text
0.00 -> 0
0.0  -> 0
```

Other rates such as `0.081` remain unchanged.

## Vendor Country Expansion Rules

The `vendorCountry` field supports shorthand values.

### `EU`

Expands to the current built-in EU ISO alpha-2 country code list:

```text
AT, BE, BG, HR, CY, CZ, DK, EE, FI, FR, DE, GR, HU, IE, IT, LV, LT, LU, MT, NL, PL, PT, RO, SK, SI, ES, SE
```

### `NON-EU`

Also supported as:

```text
NON EU
NONEU
```

This expands to the built-in non-EU country list in the tool.

### `EU exkl. ...`, `EU excl ...`, `EU excluding ...`

Supported forms:

```text
EU exkl. CH, LI
EU excl DE, FR
EU excluding AT, NL
```

Behavior:

- expand `EU`
- remove the listed ISO country codes from that EU expansion

Note:

- the exclusion parser expects ISO alpha-2 codes after `exkl`, `excl`, or `excluding`
- exclusions only affect the EU expansion part

## Running Locally

### Requirements

- macOS
- Node.js installed

No external dependencies are required.

### Start the app

From the project folder:

```bash
node server.js
```

Then open:

```text
http://localhost:3000
```

## Project Files

```text
index.html         Main UI
styles.css         App styling
app.js             Browser UI logic
transform-core.js  Transformation rules
server.js          Local static HTTP server
package.json       Minimal project metadata
```

## How To Use

1. Start the local server with `node server.js`
2. Open `http://localhost:3000`
3. Paste tab-separated data into the input area
4. Click `Transform Data`
5. Review the output table
6. Use `Copy Output` to copy TSV output
7. Use `Download CSV` to save the transformed data

## Example Input

```text
code	name	vendorCountry	recipientCountry	itemsTaxRate	category	taxExemption	dgCase	Kommentar	to be implemented
20	Vorsteuerfrei	CH, LI	CH	0.00	service, goods	false	false		yes
29	Vorsteuerfrei Ausland	EU exkl. CH, LI; NON-EU	CH	0.00	service, goods	false	false		yes
08	8,1% Mehrwertsteuer ab 01.01.2024	CH	CH	0.081	service, goods	false	true		yes
```

## Example Output

```text
code	name	vendorCountry	recipientCountry	itemsTaxRate	category	taxExemption	dgCase
20	Vorsteuerfrei	CH	CH	0	service	false	false
20	Vorsteuerfrei	LI	CH	0	service	false	false
20	Vorsteuerfrei	CH	CH	0	goods	false	false
20	Vorsteuerfrei	LI	CH	0	goods	false	false
29	Vorsteuerfrei Ausland	AT	CH	0	service	false	false
29	Vorsteuerfrei Ausland	BE	CH	0	service	false	false
...
```

## GitHub Publishing

If someone clones the repo on another Mac:

```bash
git clone git@github.com:aborzzattohypatos/TaxCode_Expander.git
cd TaxCode_Expander
node server.js
```

Then open:

```text
http://localhost:3000
```

## Notes

- the app is served over local HTTP because modern browsers can restrict JavaScript behavior on raw `file://` pages
- the current implementation is intentionally lightweight and uses plain HTML, CSS, and JavaScript
- the built-in country shorthand logic can be extended later if your business rules evolve
