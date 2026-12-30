# @vjymisal0/aadhaar-mask 🇮🇳

[![npm version](https://img.shields.io/npm/v/@vjymisal0/aadhaar-mask.svg?color=blue)](https://www.npmjs.com/package/@vjymisal0/aadhaar-mask)
[![npm downloads](https://img.shields.io/npm/dm/@vjymisal0/aadhaar-mask.svg)](https://www.npmjs.com/package/@vjymisal0/aadhaar-mask)
[![CI](https://github.com/vjymisal0/aadhaar-mask/actions/workflows/ci.yml/badge.svg)](https://github.com/vjymisal0/aadhaar-mask/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue.svg)](https://www.typescriptlang.org/)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](#)
[![Dual ESM/CJS](https://img.shields.io/badge/module-ESM%20%2B%20CJS-orange.svg)](#)

> **Check the format and Verhoeff check digit of an Indian Aadhaar number, and hide its first 8 digits (`XXXX XXXX 1234`). No dependencies.**

Demo and docs: [aadhaar-mask.vijaymisal.tech](https://aadhaar-mask.vijaymisal.tech). Not affiliated with UIDAI.

---

## 📑 Table of Contents

- [Why aadhaar-mask?](#why-aadhaar-mask)
- [What the rules say](#what-the-rules-say)
- [Features](#features)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [API Reference](#api-reference)
  - [`validateAadhaar`](#validateaadhaar)
  - [`isValidAadhaar`](#isvalidaadhaar)
  - [`maskAadhaar`](#maskaadhaar)
  - [`isAadhaarMasked`](#isaadhaarmasked)
  - [`validateVerhoeff`](#validateverhoeff)
  - [`generateVerhoeffCheckDigit`](#generateverhoeffcheckdigit)
  - [`formatAadhaar` & `unformatAadhaar`](#formataadhaar--unformataadhaar)
  - [`generateAadhaar`](#generateaadhaar)
- [Error Handling](#error-handling)
- [Mathematical Underpinnings (Verhoeff Algorithm)](#mathematical-underpinnings-verhoeff-algorithm)
- [Security & Best Practices](#security--best-practices)
- [Contributing & Development](#contributing--development)
- [License](#license)

---

## Why aadhaar-mask?

Regular expressions can check that a number has 12 digits, but not its check digit. This package checks the length, the first digit and the **Verhoeff check digit**, and masks the number.

- **Zero dependencies**: plain TypeScript, nothing else to install.
- **Works offline**: it never contacts UIDAI, so it cannot tell whether a number was issued or who holds it.
- **ESM and CommonJS**: ships `.d.ts` and `.d.mts` types for both.

---

## What the rules say

This package hides digits. Using it does not make a system compliant with any law. Read the rules that apply to you.

1. **UIDAI** describes a masked Aadhaar as one where the first 8 digits are replaced with "xxxx-xxxx" and only the last 4 are visible ([UIDAI FAQ](https://uidai.gov.in/en/283-faqs/aadhaar-online-services/e-aadhaar/1891-what-is-the-password-of-e-aadhaar.html)). `maskAadhaar` hides the same 8 digits.
2. **Section 29(4) of the Aadhaar Act, 2016**, as amended in 2019, says that no Aadhaar number, demographic information or photograph collected or created under the Act shall be "published, displayed or posted publicly", except for purposes specified by regulations ([text of the Act](https://uidai.gov.in/images/Aadhaar_Act_2016_as_amended.pdf)).
3. **Rule 9(16) of the Prevention of Money-laundering (Maintenance of Records) Rules, 2005** tells reporting entities, such as banks, to have a client who submits an Aadhaar number redact or black it out where authentication is not required. RBI's KYC Master Direction repeats this. Neither says how many digits to hide.

---

## Features

- 🛡️ **Complete Aadhaar Validation**: Validates length, non-digit sanitization, 0/1 prefix bans, repeating digit bans, and the Verhoeff check.
- 🎭 **Flexible Masking**: Mask with standard spaces (`XXXX XXXX 1234`), hyphens (`XXXX-XXXX-1234`), compact (`XXXXXXXX1234`), or custom characters (`**** **** 1234`).
- 🧮 **Standalone Verhoeff**: Re-usable $D_5$ checksum validator and check-digit generator for any numeric string.
- 🎨 **Formatting Helpers**: Format and unformat 12-digit numbers cleanly.
- 🧪 **Test Generator**: Generate random 12-digit numbers that pass every check, for local test suites and CI pipelines.
- ⚡ **TypeScript-First**: Complete type safety with structured error codes.

---

## Installation

```bash
# npm
npm install @vjymisal0/aadhaar-mask

# pnpm
pnpm add @vjymisal0/aadhaar-mask

# yarn
yarn add @vjymisal0/aadhaar-mask

# bun
bun add @vjymisal0/aadhaar-mask
```

---

## Quick Start

### ESM / TypeScript
```typescript
import {
  validateAadhaar,
  maskAadhaar,
  isValidAadhaar,
  formatAadhaar,
} from '@vjymisal0/aadhaar-mask';

// 1. Validate an Aadhaar number
const validation = validateAadhaar('9999 9999 0019');
if (validation.isValid) {
  console.log('Clean Aadhaar:', validation.cleanAadhaar);
} else {
  console.error(`Invalid Aadhaar [${validation.code}]: ${validation.error}`);
}

// 2. Mask an Aadhaar number (defaults to "XXXX XXXX 1234")
const masked = maskAadhaar('9999 9999 0019');
console.log(masked); // "XXXX XXXX 0019"

// 3. Quick boolean check
if (isValidAadhaar('9999 9999 0019')) {
  // The format and check digit are right. This does not verify identity.
}
```

### CommonJS
```javascript
const { validateAadhaar, maskAadhaar } = require('@vjymisal0/aadhaar-mask');

const masked = maskAadhaar('999999990019');
console.log(masked); // "XXXX XXXX 0019"
```

---

## API Reference

### `validateAadhaar(aadhaar: string): AadhaarValidationResult`

Checks the format and the check digit:
- Cleans whitespace and hyphens.
- Ensures exact length of 12 digits.
- Rejects numbers starting with `0` or `1` (reserved by UIDAI).
- Rejects all 12 identical repeating digits (e.g. `222222222222`).
- Verifies mathematical Verhoeff checksum.

**Returns:**
```typescript
interface AadhaarValidationResult {
  isValid: boolean;
  cleanAadhaar?: string;
  error?: string;
  code?: AadhaarValidationErrorCode;
}
```

**Example:**
```typescript
import { validateAadhaar } from '@vjymisal0/aadhaar-mask';

// Valid
validateAadhaar('9999 9999 0019');
// => { isValid: true, cleanAadhaar: '999999990019' }

// Invalid starting digit
validateAadhaar('0123 4567 8901');
// => { isValid: false, code: 'RESERVED_PREFIX', error: "Aadhaar number cannot start with '0' (reserved by UIDAI)" }

// Invalid length
validateAadhaar('23456');
// => { isValid: false, code: 'INVALID_LENGTH', error: 'Aadhaar number must be exactly 12 digits (received 5)' }
```

---

### `isValidAadhaar(aadhaar: string): boolean`

Convenient shorthand function returning boolean `true` if valid, `false` otherwise.

```typescript
import { isValidAadhaar } from '@vjymisal0/aadhaar-mask';

if (!isValidAadhaar(userInput)) {
  throw new Error('Please provide a valid 12-digit Aadhaar number');
}
```

---

### `maskAadhaar(aadhaar: string, options?: AadhaarMaskOptions): string`

Masks the first 8 digits of a 12-digit Aadhaar number, leaving only the last 4 digits visible.

**Options:**
```typescript
interface AadhaarMaskOptions {
  /**
   * Separator between 4-digit groups.
   * Default: ' ' (space) -> "XXXX XXXX 1234"
   */
  separator?: string;

  /**
   * Mask character for each hidden digit. Must be a single char.
   * Default: 'X'
   */
  maskChar?: string;

  /**
   * Pre-masking validation mode:
   * - true | 'strict': Full UIDAI + Verhoeff validation. Throws AadhaarValidationError if invalid.
   * - 'lenient': Requires 12 numeric digits, skips every other check.
   * - false | 'none': Same as 'lenient'.
   * - Any other value counts as true.
   * Default: true
   */
  validate?: boolean | 'strict' | 'lenient' | 'none';
}
```

**Examples:**
```typescript
import { maskAadhaar } from '@vjymisal0/aadhaar-mask';

const num = '999999990019';

// Default: spaced 4-digit groups
maskAadhaar(num);
// => "XXXX XXXX 0019"

// Hyphen separated
maskAadhaar(num, { separator: '-' });
// => "XXXX-XXXX-0019"

// Compact (no separator)
maskAadhaar(num, { separator: '' });
// => "XXXXXXXX0019"

// Custom mask character
maskAadhaar(num, { maskChar: '*' });
// => "**** **** 0019"

// Lenient: 12 digits are enough, the check digit may be wrong
maskAadhaar('234567890123', { validate: 'lenient' });
// => "XXXX XXXX 0123"
```

---

### `isAadhaarMasked(aadhaar: string): boolean`

Checks if a string is already in a recognized masked Aadhaar format: 8 places hidden by the same character, then 4 digits, in groups split by a space, a hyphen or nothing. `maskAadhaar` can also use other separators, which this function does not recognize.

```typescript
import { isAadhaarMasked } from '@vjymisal0/aadhaar-mask';

isAadhaarMasked('XXXX XXXX 1234'); // true
isAadhaarMasked('XXXX-XXXX-1234'); // true
isAadhaarMasked('XXXXXXXX1234');   // true
isAadhaarMasked('**** **** 1234'); // true
isAadhaarMasked('2345 6789 1234'); // false (unmasked)
isAadhaarMasked('password1234');   // false (not a mask)
```

---

### `validateVerhoeff(numStr: string): boolean`

Performs standalone Verhoeff checksum validation on any numeric string.

```typescript
import { validateVerhoeff } from '@vjymisal0/aadhaar-mask';

validateVerhoeff('2363'); // true
validateVerhoeff('2364'); // false
```

---

### `generateVerhoeffCheckDigit(numStr: string): number`

Calculates the single Verhoeff check digit for any base digit string.

```typescript
import { generateVerhoeffCheckDigit, appendVerhoeffCheckDigit } from '@vjymisal0/aadhaar-mask';

const check = generateVerhoeffCheckDigit('236'); // 3
const full = appendVerhoeffCheckDigit('236');    // "2363"
```

---

### `formatAadhaar` & `unformatAadhaar`

Pretty-prints or un-formats 12-digit Aadhaar numbers.

```typescript
import { formatAadhaar, unformatAadhaar } from '@vjymisal0/aadhaar-mask';

formatAadhaar('234567891234');       // "2345 6789 1234"
formatAadhaar('234567891234', '-');  // "2345-6789-1234"

unformatAadhaar('2345 6789 1234');   // "234567891234"
unformatAadhaar('2345-6789-1234');   // "234567891234"
```

---

### `generateAadhaar(options?: GenerateAadhaarOptions): string`

Generates a random 12-digit number that passes every check in this package. It uses `Math.random()`. For test fixtures and mock KYC pipelines.

> ⚠️ **Notice**: The number is random, so it can be one that UIDAI has issued to a person. Do not publish it or send it to a live service. For a number you show to others, use `9999 9999 0019`, one of the test numbers UIDAI publishes for developers. It says they are not real residents' numbers.

```typescript
import { generateAadhaar } from '@vjymisal0/aadhaar-mask';

const testAadhaar = generateAadhaar();
// 12 digits, different each time

const formatted = generateAadhaar({ separator: ' ' });
// the same, in groups of 4
```

---

## Error Handling

All thrown errors inherit from `AadhaarValidationError`, exposing an explicit machine-readable `code`:

```typescript
import { maskAadhaar, AadhaarValidationError } from '@vjymisal0/aadhaar-mask';

try {
  maskAadhaar('invalid-aadhaar');
} catch (error) {
  if (error instanceof AadhaarValidationError) {
    console.error(error.code);    // e.g. 'CONTAINS_NON_DIGITS'
    console.error(error.message); // Human-readable error description
  }
}
```

### Error Codes

| Code | Cause |
|---|---|
| `INVALID_TYPE` | Input or `separator` was not a string. |
| `EMPTY_INPUT` | Input string was empty or contained only whitespace. |
| `INVALID_LENGTH` | Sanitized input did not contain exactly 12 digits. |
| `CONTAINS_NON_DIGITS` | Input contained characters other than digits, spaces, or hyphens. |
| `RESERVED_PREFIX` | Input began with `0` or `1` (violating UIDAI rules). |
| `REPEATING_DIGITS` | All 12 digits were identical (e.g. `222222222222`). |
| `INVALID_CHECKSUM` | Input failed the Verhoeff checksum calculation. |
| `INVALID_MASK_CHAR` | `maskChar` was not a string of length 1. Most emoji have length 2. |

---

## Mathematical Underpinnings (Verhoeff Algorithm)

The Verhoeff algorithm was invented by Dutch mathematician Jacobus Verhoeff in 1969. It uses the properties of the non-abelian **dihedral group $D_5$** of order 10 (symmetries of a regular pentagon) combined with a permutation group $P$.

Unlike the Luhn algorithm (mod 10), which misses a swap of `09` and `90`, Verhoeff:
- Detects **100%** of single-digit substitution errors ($a \to b$).
- Detects **100%** of adjacent transposition errors ($ab \to ba$).
- Detects about **95.5%** of twin errors ($aa \to bb$).
- Detects about **94.2%** of jump transpositions ($abc \to cba$).

UIDAI utilizes the Verhoeff algorithm on the 11 base digits to generate the 12th check digit.

---

## Security & Best Practices

1. **Never Log Plaintext Aadhaar**: Always pass through `maskAadhaar()` prior to sending strings to log aggregators (Datadog, CloudWatch, Sentry, etc.).
2. **`validateAadhaar` returns the full number** in `cleanAadhaar`. Do not log the whole result.
3. **Transmission**: Mask Aadhaar numbers in API responses and frontend payloads whenever display is required.

---

## Contributing & Development

```bash
# Clone the repository
git clone https://github.com/vjymisal0/aadhaar-mask.git
cd aadhaar-mask

# Install dependencies
npm install

# Run unit tests
npm test

# Build dual ESM/CJS bundles
npm run build

# Run type checks
npm run typecheck
```

---

## Security and compliance note

This library performs local format/checksum operations and masking. It is not an official UIDAI verification service or certification of regulatory compliance.

## License

MIT

## Support

[Sponsor this project on GitHub](https://github.com/sponsors/vjymisal0) or [buy me a coffee](https://buymeacoffee.com/vjymisal0).
