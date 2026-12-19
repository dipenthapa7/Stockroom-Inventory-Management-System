# Stockroom quality requirements

These are targets. See the test matrix for observations. Browser storage is local to a device and browser profile.

## NFR01  Access control

A signed-out visitor should reach login or an access message. Staff can view products but cannot add or edit them.

**Verification.** Open the admin URL signed out and try Add Product as staff.

## NFR02  Usability

At least 80% of assigned tasks should be completed without help. The average ease rating should reach 4 out of 5.

**Verification.** Record independent completions and ratings in five proposed sessions.

## NFR03  Responsiveness

After a valid movement, the new balance should appear without a manual reload.

**Verification.** Compare the balance before saving and immediately after confirmation.

## NFR04  Reliability

A rejected action must leave the balance and history unchanged. Each accepted sale deducts stock once.

**Verification.** Retry an excessive issue and reopen a sale receipt. Compare history and balance.

## NFR05  Compatibility

Forms, errors and save controls should remain readable on phones, tablets and desktops.

**Verification.** Check 390, 768 and 1440 px for clipping, overlap and horizontal scrolling.

## NFR06  Browser storage

A reload in the same browser should retain saved records and the selected theme.

**Verification.** Reload after an edit and after a theme change. Check each independently.

## NFR07  Maintainability

The same low-stock rule should apply in the catalogue, alert list and report.

**Verification.** Review the rule and compare all three views at 8, 10 and 15 against a minimum of 10.
