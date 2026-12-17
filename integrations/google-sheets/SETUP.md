# Birthwave enquiry integration

Use [Code.gs](./Code.gs) as the complete contents of the Apps Script editor's `Code.gs` file. The site defaults to demo mode. Use a local environment and fictional leads for verification.

## Configure Google Apps Script

1. Open the Apps Script project for **Birthwave Fertility & Preconception Care LP**. Paste the code and save it.
2. Under **Services → +**, add **Google Sheets API** with identifier `Sheets` and version `v4`. If the script uses a standard Google Cloud project, also enable the Sheets API in that project. [Google Advanced Sheets setup](https://developers.google.com/apps-script/advanced/sheets)
3. Generate a separate secret for each environment. Run the following on your machine and transfer the result directly into Script Properties and your local environment file or the approved Vercel Secret. Keep it out of chat, screenshots, and Git.

   ```sh
   node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

4. In **Project Settings → Script Properties**, set these exact values.

   | Property | Value |
   |---|---|
   | `SPREADSHEET_ID` | The identifier between `/d/` and the next slash in the Google Sheets URL |
   | `SHEET_NAME` | `Leads` |
   | `SHARED_SECRET` | The generated 64-character lowercase hexadecimal secret |

5. With row 1 containing the supplied headers, select `setupBirthwaveLeadIntegration` in the editor and run it. Approve the Google permissions with an account that can edit the sheet. Setup verifies the headers and creates a hidden **_Birthwave Lead Ledger** tab. The Leads header row can be reordered because writes use header names. Keep each required header unique, and keep the ledger in its original row order.
6. Go to **Deploy → New deployment → Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone**, so the Next.js server can call it without a Google browser session. The script authenticates requests with HMAC signatures before opening the sheet. Copy the deployed URL ending in `/exec`. Use **Deploy → Manage deployments → Edit → New version** when updating that deployment. If your Workspace restricts anonymous web apps, ask the administrator for an approved deployment method. [Google Apps Script web app deployment](https://developers.google.com/apps-script/guides/web)

## Set the server environment

Use these exact names in the ignored `.env.local` for local testing. For the later Vercel configuration, use the same names in the appropriate environment. Store the shared secret as a Vercel **Secret**. [Vercel environment variables](https://vercel.com/docs/environment-variables) · [Vercel Config and Secret types](https://vercel.com/changelog/environment-variables-now-use-config-and-secret-types)

| Variable | Value |
|---|---|
| `BIRTHWAVE_LEADS_ENABLED` | `true` to enable the save flow in the environment being tested. Leave it unset or `false` in Production pending approval. |
| `BIRTHWAVE_LEADS_ORIGIN` | Exact origin serving the form, with no trailing slash. For the local instructions, use `http://127.0.0.1:3003`. Use a single approved origin per deployment. |
| `BIRTHWAVE_APPS_SCRIPT_URL` | The corresponding Google Apps Script `https://script.google.com/macros/s/…/exec` URL |
| `BIRTHWAVE_LEADS_SECRET` | The exact value of the matching `SHARED_SECRET` Script Property |
| `BIRTHWAVE_LEADS_UTM_ENABLED` | Optional. Default off. Set to `true` after confirming approval for these campaign tags. |

Restart the local dev server after editing `.env.local`. An environment change on Vercel takes effect with a new build and deployment. The landing page passes only the mode and tracking flags to its client component. The endpoint and secret stay server-side. [Next.js environment variables](https://nextjs.org/docs/app/guides/environment-variables)

With tracking enabled, the URL may supply `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, and `utm_term`. Values must be campaign slugs of up to 80 characters using ASCII letters, numbers, dots, underscores, tildes, or hyphens. Use campaign identifiers only. The integration ignores other URL parameters and leaves missing fields, GCLID and FBCLID blank. The app does not read or store IP addresses.

## Verify locally with fictional data

1. Set `BIRTHWAVE_LEADS_ENABLED=true` locally with the test deployment details. Run `npm run dev -- --hostname 127.0.0.1 --port 3003`. Open [the local test page](http://127.0.0.1:3003/services/fertility-preconception-care?utm_source=local-test&utm_medium=manual&utm_campaign=integration-check&gclid=fictional&fbclid=fictional).
2. Submit the hero form using **Fictional Hero**, **+1 202-555-0101**, and **hero-test@example.invalid**. Select a fictional consultation interest and callback preference and check consent. Confirm it displays **Your enquiry has been saved** and that exactly one row appears in **Leads**. The row should have a UTC ISO timestamp created by Apps Script, the phone stored as text with its leading plus sign, and **Hero Form** in **Form Location**.
3. Submit the bottom form as **Fictional Bottom**, **+1 202-555-0102**, and leave the optional fields empty. Confirm **Bottom Form** is recorded and missing optional values stay blank. When the UTM flag is on, only the three supplied approved test tags should be present. Both click ID columns should stay blank either way.
4. Try an empty required field and an invalid phone. Confirm the existing field feedback appears and no row is added. To check literal cell storage, a separate fictional lead name of `=1+1` should display exactly `=1+1` in Sheets. Use a new fictional phone for this check, such as **+1 202-555-0103**.
5. Immediately repeat the same fictional enquiry from a fresh tab with the same name, phone, email, and preferences. Confirm it does not create a second row or a fresh success message. If a request times out, retry with the same entries in the original form. The request key is held in memory and the script can confirm the original successful write for up to 24 hours.
6. To check failure handling, temporarily use a different fictional secret in the local environment while leaving the test script's secret intact. Restart and submit fictional data. The form should show that it could not confirm the save and retain the entries. Restore the correct local value afterward.
7. Switch the local flag off and restart. Confirm the original demo disclosure and demo thank-you page return and that submitting creates no Sheets entry.

The Leads write and its retry record are committed in a single Sheets batch. The hidden ledger contains a server timestamp and keyed hashes only. Its active retry history is 24 hours, and expired entries are pruned on the next successful write. It enforces 20 saved leads per rolling 10 minutes across all instances, up to 3 saves per phone per rolling hour, and rejects an identical enquiry within 10 minutes. The Next.js process also caps bursts per instance. This limits writes without using IP addresses or treating a same-origin check as proof a caller is human. [Atomic Sheets batch updates](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets/batchUpdate)

Limit Sheet and Script editor access to approved staff. Hidden tabs remain accessible to editors. Before enabling real enquiries, confirm the organization has approved this exact healthcare workflow and that its agreements with Vercel and Google permit the data involved. Vercel's standard DPA restricts sensitive and special-category customer data. If that restriction applies to these enquiries under the company's agreement, keep Production in demo mode until an approved hosting path is in place. [Vercel DPA, Schedule 1](https://vercel.com/legal/dpa)
