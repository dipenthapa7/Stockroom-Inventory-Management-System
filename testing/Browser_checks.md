# Stockroom browser observations

The five checks below used the [deployed welcome page](https://stockroom-inventory-management-syst.vercel.app/) in a signed-out Chrome session. The browser review did not submit credentials or change stock. It covers navigation and visible data only.

| ID | Action | Observation | Result |
|---|---|---|---|
| S01 | Select Administrator sign-in on Home. | The admin form and its sign-in button appeared. | Pass |
| S02 | Choose Staff sign-in from the admin form. | The heading and button changed to the staff workspace. | Pass |
| S03 | Open /admin/dashboard directly while signed out. | Vercel returned 404 NOT_FOUND. No app login or access-denied screen appeared. | Fail |
| I01 | Compare the three displayed quantities with their minimums. | P110 showed 0/20, P102 showed 6/12 and P105 showed 9/10. All three were below minimum and the count was three. | Pass |
| I02 | Select dark theme, reload, then switch back. | The reload retained dark mode. The original light theme was restored. | Pass |

## Retest S03

Check how the host serves direct application paths. Repeat with a fresh visit and a page reload. A signed-out visitor should reach sign-in or a clear access message. Confirm that staff access is blocked and the admin can open the route after signing in. The 404 does not establish whether authorization works.

## Test data

The legacy workbook uses illustrative accounts. For an authenticated run use the role-specific demo account displayed on the welcome page and record any different generated product ID. Start each case at its stated balance. Never reset real inventory. The original 80 actions, the separate automated run and these 22 matrix rows have different scopes.
