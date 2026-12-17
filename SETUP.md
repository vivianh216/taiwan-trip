# Taiwan Travel Guide — setup

## GitHub Pages
Open Settings → Pages → Build and deployment → Source: Deploy from a branch → main, / (root) → Save.
The intended site is https://vivianh216.github.io/taiwan-trip/ . Wait until GitHub confirms the deployment.

## Private response sheet
1. Open the destination Google Sheet (keep it private).
2. Extensions → Apps Script; paste the entire contents of Code.gs into the editor and save.
3. Select setup in the function dropdown, click Run, and authorize access as spreadsheet owner. Check that the Travel Preferences tab exists.
4. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone (including signed-out guests, if offered by your Google account). Deploy and copy the Web app URL ending /exec.
5. Update config.js in this repository: set window.RESPONSE_ENDPOINT to the copied URL. Do not put Google credentials or access tokens in GitHub.
6. Open the published website, choose a few test ratings, add a nickname TEST and a note, then Submit preferences. The new tab must say Preferences saved; check the private sheet for the TEST rows. Delete the test rows afterwards if desired.

Only the public submission endpoint is exposed. It accepts anonymous writes, so it could receive unwanted submissions from anyone who obtains the URL. Do not expose the response spreadsheet publicly; disable the web app after the trip if no longer needed. The endpoint returns no spreadsheet data. Copy preferences remains available without the endpoint.
