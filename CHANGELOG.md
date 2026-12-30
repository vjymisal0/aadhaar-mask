# Changelog

## 1.2.0

Two checks are stricter in this version: `isAadhaarMasked`, and `maskAadhaar` when `validate` has a value that is not documented.

- `isAadhaarMasked` no longer returns `true` for ordinary text that ends in 4 digits, such as `password1234` or `invoice-2024`. All 8 hidden places must be the same character, ignoring case.
- `maskAadhaar` runs the full check unless `validate` is `'lenient'`, `'none'` or `false`. Before, a value such as `'Strict'` or `null` skipped the check without a word.
- `maskAadhaar` throws `AadhaarValidationError` when `maskChar` is not a string. Before, `null` crashed with a plain `TypeError`.
- `maskAadhaar` and `formatAadhaar` throw `AadhaarValidationError` when `separator` is not a string. Before, `null` was written into the result as `XXXXnullXXXXnull0019`.
- README: the example numbers now pass the check. The old ones failed it, so the quick start threw an error. All examples use `9999 9999 0019`, a test number that UIDAI publishes for developers.
- README: removed claims of regulatory compliance and corrected what UIDAI, the Aadhaar Act and the anti-money-laundering rules say about masking.
- README: `generateAadhaar` returns random numbers, so a result can belong to a person. The README said that it could not.
- README: corrected the Verhoeff and Luhn error rates and the list of type files.
- Set the homepage to https://aadhaar-mask.vijaymisal.tech.

## 1.1.4

- README: npm downloads badge; License and Support are the last sections.
- LICENSE names Vijay Misal as the copyright holder.

## 1.1.3

- Set the npm `author` field to Vijay Misal (https://github.com/vjymisal0).

## 1.1.0

- Raised the minimum supported Node.js version to 20 (Node 16 and 18 are end-of-life).
- Upgraded dev tooling (Vitest 5, TypeScript 5.9, tsup 8.5) and resolved all audit advisories.
- CI now tests on Node 22 and 24 and smoke-tests the packed package on Node 20.

## 1.0.3

- Expanded API documentation and documented limitations.

## 1.0.1

- Documented package metadata and release baseline.
