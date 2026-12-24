# Bulk Email & Domain Deliverability Verifier — Live DNS MX, SPF & DMARC ($0.80 / 1k)

Validate, clean, and score bulk B2B email lists before cold outreach or CRM import using **real-time DNS MX, SPF, and DMARC checks**, **120+ disposable/burner domain detection**, **role-address tagging**, **typo suggestions**, and **enterprise mail provider classification** (`Google Workspace`, `Microsoft 365`, `Proofpoint`, `Mimecast`, `Proton`, `Zoho`, `Fastmail`, `Amazon SES`).

**`$0.80 / 1,000 emails`** · **`$0` Actor Start fee** · **Apify free `$5/mo` tier = 6,250 verified emails** · **256 MB RAM** · **Zero SMTP spam probes**

## Why Outbound Agencies, Clay Users & RevOps Teams Choose This Verifier

| Capability | Expensive SaaS Verifiers | **Bulk Email Deliverability Verifier (Pure DNS)** |
|---|---|---|
| **Cost per 1,000 Emails** | `$4.00 – $10.00 / 1k` (monthly sub) | **`$0.80 / 1k`** (Pay-Per-Event, `$0` start fee) |
| **Speed (1,000 emails)** | Queued batch jobs (minutes) | **Seconds** (domain-level concurrent DNS cache) |
| **Enterprise Mail Provider Tagging** | Often omitted | **Detects Google Workspace, M365, Proofpoint, Mimecast...** |
| **SPF & DMARC Security Posture** | Paid add-on | **Built-in (`hasSpf`, `hasDmarc`, `dmarcPolicy`)** |
| **Typo & Burner Catching** | Basic | **120+ disposable domains + `gmial.com → gmail.com` fixes** |

## Key Features
- **Live DNS Verification (`hasMx`, `primaryMx`, `mxCount`):** Resolves live MX records across redundant public resolvers (`1.1.1.1`, `8.8.8.8`, `9.9.9.9`) with automatic domain caching.
- **0–100 Deliverability Score & Status (`valid` / `risky` / `invalid`):** Combines RFC syntax, live MX, SPF, DMARC, disposable check, typo detection, and role-account weighting.
- **Enterprise ESP Classification (`mailProvider`):** Essential for ESP-matching in cold email infrastructure (route Google Workspace leads to Google inboxes, M365 leads to Outlook inboxes).
- **Zero-Risk Hygiene:** Flags `isDisposable`, `isFreeProvider`, `isRoleBased` (`info@`, `support@`, `noreply@`), and `didYouMean` typos cleanly.

## Connect to Claude Desktop or Cursor via Apify MCP (5 Lines)

```json
{
  "mcpServers": {
    "email-verifier": {
      "url": "https://mcp.apify.com/?tools=fastdata-studio/email-deliverability-verifier-api"
    }
  }
}
```

## Input Example

```json
{
  "emails": [
    "alex@stripe.com",
    "info@anthropic.com",
    "test@mailinator.com",
    "typo@gmial.com",
    "nobody@nonexistent-domain-998877.xyz"
  ]
}
```

## Output Example

```json
{
  "email": "alex@stripe.com",
  "status": "valid",
  "deliverabilityScore": 100,
  "syntaxValid": true,
  "domain": "stripe.com",
  "hasMx": true,
  "primaryMx": "aspmx.l.google.com",
  "mxCount": 5,
  "mailProvider": "Google Workspace",
  "hasSpf": true,
  "hasDmarc": true,
  "dmarcPolicy": "reject",
  "isDisposable": false,
  "isFreeProvider": false,
  "isRoleBased": false,
  "didYouMean": null,
  "reasons": [],
  "verifiedAt": "2026-12-24T14:00:00.000Z"
}
```

## Complete FastData Studio B2B Lead Pipeline
- **1. Signal Discovery (`$1.00 / 1k`):** [B2B Tech Stack, Hiring Signals & Multi-ATS API](https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api) ([Free 119-Company Live Sample](https://nguyenkhoa6112000-design.github.io/apify-factory/signals.html))
- **2. Contact Extraction (`$2.00 / 1k`):** Website Email, Phone & Social Contact API
- **3. Deliverability Hygiene (`$0.80 / 1k`):** This Actor (`email-deliverability-verifier-api`)

## Data Ethics & Scope
Performs strictly standard public DNS (`MX`/`TXT`) lookups and RFC syntax validation. Never sends unsolicited SMTP probes or accesses private mailboxes.
