# dsh-grant-check Market Overview (English)

## Positioning

A stateless pre-submission grant proposal checklist runner for DSH: verify plain-text sections, required/forbidden regex patterns, and structured budget sums against bundled or custom checklists.

## Key Highlights

- **Three Configurable Rule Types**: `section` (`aliases`, `minChars`), `regex` (`required`/`forbidden`), and `sum` (`itemsField`, `totalField`, `amountKeys`, `tolerance`, with `no-data` skips).
- **Bundled Example Checklist**: Includes `checklists/nsfc.json` (8 unofficial NSFC-style example rules) and supports custom `checklistPath` files for any funder.
- **Zero-State Execution**: Reads proposal text and optional budget JSON without writing any state to disk.

## Scope & Boundaries

- Built for pre-submission lexical and budget-sum self-checks on draft grant proposals.
- Does not parse PDF/DOCX or verify factual accuracy, seals, or scans; not legal/financial/funder advice, and `100/100` does not guarantee acceptance.
