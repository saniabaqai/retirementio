# Dependency Detection Patterns

This file defines patterns derived from the `domain-ownership.json` structure.

## Data-Driven Pattern Sources

Patterns are extracted from three sources in domain-ownership.json:

1. **product_surfaces** — Feature area keywords
2. **package_ownership** — Technical/code dependencies  
3. **teams[].pods** — Granular ownership within teams

---

## Product Surface Patterns

Extracted from `product_surfaces` in domain-ownership.json:

### Payroll

```yaml
team: Payroll
group: Pay Group
org: Applications
description: "Powers the platform that ensures employees are paid accurately, compliantly, and on time"
surfaces:
  - Payroll run screens
  - Pay schedules
  - Payroll dashboard
  - Off-cycles
  - Paystubs
  - Payroll reports
keywords:
  - payroll
  - pay run
  - paycheck
  - pay schedule
  - paystub
  - off-cycle
  - gross pay
  - net pay
  - pay period
quartet:
  product: Chris Cosgrove (interim)
  engineering: Nathan Maffeo
  design: Charles Martucci (interim)
  data: Robby Sanders
pods:
  - Payroll Setup
  - Payroll Prep
  - Payroll Delivery
  - Payroll Engine
  - Payroll Platform
  - Payroll Ledger
  - Payroll Canada
  - Pay Group Mobile
```

### Tax

```yaml
team: Tax
group: Pay Group
org: Applications
description: "Ensures tax withholdings are accurate and all taxes are paid and filed on time"
surfaces:
  - Tax setup
  - Tax accounts
  - Tax payments & filings
  - W-2s
  - 1099s
  - Tax amendments
keywords:
  - tax
  - withholding
  - W-2
  - W-4
  - 1099
  - filing
  - tax account
  - tax amendment
  - jurisdiction
  - IRS
  - state tax
quartet:
  product: Luke Zeller
  engineering: Ernie Miller
  design: Ben Hester
  data: Maddy Pieper
pods:
  - Tax Experiences
  - Tax Accounts
  - Tax Calculation
  - Tax Payments & Filings
  - Tax Platform
compliance_contact: Emmett Swan
```

### Time

```yaml
team: Time
group: Pay Group
org: Applications
description: "Trusted and efficient way to track and pay hourly teams"
surfaces:
  - Timesheets
  - Clock-in
  - Time off requests
  - PTO policies
  - Scheduling
  - Project tracking
keywords:
  - timesheet
  - time tracking
  - clock in
  - clock out
  - PTO
  - time off
  - scheduling
  - shift
  - hours worked
  - overtime
  - project tracking
quartet:
  product: Corey Seiderman
  engineering: Jessica Chin
  design: Ben Yee
  data: Lawrence Chin
pods:
  - Scheduling
  - Time Off
  - Time Tracking
  - Project Tracking
```

### Benefits

```yaml
team: Benefits
group: Benefits Group
org: Applications
description: "Health insurance brokerage and benefits administration"
surfaces:
  - New plan applications
  - Renewals
  - Employee enrollments
  - Carrier integrations
  - COBRA
  - HSA/FSA
keywords:
  - benefits
  - health insurance
  - medical
  - dental
  - vision
  - enrollment
  - carrier
  - COBRA
  - HSA
  - FSA
  - open enrollment
  - renewal
  - 401k
  - retirement
quartet:
  product: Julia Miller
  engineering: Ross O'Flanagan
  design: Sarah Babetski
  data: Cheng Qian
pods:
  - New Benefits
  - Benefits Growth
  - Renewals
  - Enrollment Experience
  - Integrated Benefits
  - Carrier Automation
  - Orca
  - Partnered Benefits
  - PEO
  - Carrier Registry
compliance_contact: Isabel Tejada
```

### Money (Consumer & Business)

```yaml
team: Consumer Money
group: Money Group
org: Applications
description: "Consumer and business banking products"
surfaces:
  - Gusto Cash Accounts
  - On Demand Pay
  - Bill Pay
  - Lending
  - Invoicing
  - Expenses
keywords:
  - cash account
  - wallet
  - on demand pay
  - instant pay
  - bill pay
  - lending
  - invoicing
  - expenses
  - bank account
  - direct deposit
  - ACH
  - wire
quartet:
  product: Dave Campbell
  engineering: Jiaqi Wang
  design: Cameron Wu
  data: Nate Parry
pods:
  - CM Core Experience
  - CM Foundation
  - CM Emerging Products
compliance_contact: Jonathan Joyner

---

team: Business Money
group: Money Group
keywords:
  - cash flow
  - expenses
  - business banking
quartet:
  product: Chris Lysiuk
  engineering: Zeus Mistry
pods:
  - Cash Flow
  - Expenses

---

team: Payments
group: Money Group
keywords:
  - payment
  - payments
  - money movement
  - disbursement
  - payment rails
quartet:
  product: John Tullis
  engineering: Sanchay Subhedar
pods:
  - Payments Infrastructure
```

### HR Experiences

```yaml
team: HR Experiences
group: HR Experiences Group
org: Applications
description: "Build confident, compliant workplaces"
surfaces:
  - Employee Handbooks
  - Hiring/ATS
  - I-9/E-Verify
  - Performance Management
  - Background Checks
keywords:
  - handbook
  - hiring
  - ATS
  - I-9
  - E-Verify
  - onboarding
  - new hire
  - background check
  - performance review
  - performance management
  - offer letter
quartet:
  product: Rachel Kaplowitz
  engineering: Eric Morris
  design: Tommy Kuntze
pods:
  - HR Compliance Experiences
  - People & Culture Apps
  - Gusto HR Partners
  - Member Lifecycle
compliance_contact: Folasha Blugh
```

### Gusto Pro

```yaml
team: Gusto Pro
group: Gusto Pro Group
org: Applications
description: "Tools for accountants to manage clients at scale"
surfaces:
  - Payroll Hub
  - Smart Import
  - Bookkeeping Integrations
  - Firm Dashboard
  - Partner Program
keywords:
  - accountant
  - bookkeeper
  - firm
  - partner
  - Gusto Pro
  - smart import
  - client management
  - multi-client
quartet:
  product: Bridgette Haymaker
  engineering: Ian Smith
  design: Will Tsui
  data: Rebecca Ferrell
pods:
  - Efficient Workflows
  - Integrations
  - Advisory
  - Growth
```

---

## Package Ownership Patterns

Use these for **technical dependency detection** when initiatives mention code, APIs, or infrastructure:

```yaml
Payroll Setup:
  packages:
    - packs/product_services/payroll/workweek
  keywords: [workweek, pay period setup, schedule configuration]
  team: Payroll

Payroll Delivery:
  packages:
    - packs/product_services/payroll/payroll_approval_requests
  keywords: [approval, payroll submission, run payroll]
  team: Payroll

Time Tools:
  packages:
    - packs/product_services/time/time_off
    - packs/product_services/time/scheduling
    - packs/product_services/time/_admin
    - packs/product_services/time/_api
  keywords: [time API, scheduling API, time off API]
  team: Time

Consumer Money:
  packages:
    - packs/product_services/consumer_banking/helix
    - packs/product_services/consumer_banking/plaid_core_exchange
  keywords: [helix, plaid, banking API, core exchange]
  team: Consumer Money

Business Money:
  packages:
    - packs/product_services/members/business_money_admin
  keywords: [business money admin, business banking]
  team: Business Money

Benefits Applications:
  packages:
    - packs/product_services/benefits/benefits_applications
    - packs/product_services/benefits/internal_benefits
    - packs/product_services/benefits/benefits_demo_scenarios
    - packs/product_services/benefits/benefit_adjuster
  keywords: [benefits API, benefit adjuster, benefits applications]
  team: Benefits

Tax Calculation:
  packages:
    - packs/product_services/payroll/tax_exemption
    - packs/product_services/payroll/payroll_recons
    - packs/product_services/payroll/research_and_development_credit
    - packs/product_services/payroll/tax_documents_guided_refilings
  keywords: [tax calculation, tax exemption, R&D credit, recons]
  team: Tax

Identity Engineering:
  packages:
    - packs/product_services/app_integrations/it_management
  keywords: [identity, IT management, SSO, authentication]
  team: Core Platform  # Note: not in teams list, may need routing
```

---

## Cross-Cutting Teams

These teams support multiple app teams and are common dependency targets:

### Core Experiences

```yaml
group: Core Experiences
org: Core Experiences
lead: Amy Thibodeau
teams:
  - Builder Enablement
  - CoreX AI
  - Reporting Platform
  - Comms Platform
  - Mobile Core
  - People OS
keywords:
  - mobile
  - iOS
  - Android
  - push notification
  - reporting
  - analytics
  - AI
  - communications
  - notifications
  - email
  - design system
  - components
```

### Unified Service Platform

```yaml
group: Unified Service Platform
org: Core Platform
lead: Aparna Singh
teams:
  - Help Platform
  - CX BizTech
keywords:
  - help center
  - support
  - customer service
  - ticketing
  - CX
```

### Growth & Commerce

```yaml
group: Growth & Commerce
org: Growth
lead: Jasper Malcolmson
teams:
  - Growth Leads
  - Onboarding & Activation
  - Expansion
  - Revenue Systems
  - Commerce
keywords:
  - growth
  - conversion
  - activation
  - expansion
  - upsell
  - pricing
  - billing
  - commerce
```

---

## Compliance & Legal Routing

When these keywords appear, route to compliance/legal contacts:

```yaml
compliance_triggers:
  - compliance
  - regulatory
  - audit
  - SOC
  - legal
  - privacy
  - GDPR
  - CCPA
  - PII
  - data protection

routing:
  Payroll: John Stumpf (legal), Monica Joseph (compliance)
  Tax: John Stumpf (legal), Emmett Swan (compliance)
  Time: Gregory Green (legal), Monica Joseph (compliance)
  Contractors + EOR: Einat Philip (legal), Paula Jernigan (compliance)
  Consumer Money: Einat Philip (legal), Jonathan Joyner (compliance)
  Business Money: Einat Philip (legal), Jonathan Joyner (compliance)
  Payments: Einat Philip (legal), Jonathan Joyner (compliance)
  Benefits: John Stumpf (legal), Isabel Tejada (compliance)
  HR Experiences: Blane Mall (legal), Folasha Blugh (compliance)
  Gusto Pro: John Stumpf (legal), Shelly Abril (compliance)
```

---

## Confidence Scoring Rules

### High Confidence (score: 0.9-1.0)

- Exact team name match (e.g., "Payroll team")
- Exact pod name match (e.g., "Payroll Delivery")
- Package path reference (e.g., "packs/product_services/payroll")
- Multiple surface keywords (3+)

### Medium Confidence (score: 0.6-0.8)

- Single strong keyword (e.g., "payroll", "tax filing")
- Surface description match (2 keywords)
- Group name mention

### Low Confidence (score: 0.3-0.5)

- Single weak keyword (e.g., "payment" could be Payroll or Money)
- Ambiguous terms that match multiple teams
- Generic terms (e.g., "API", "integration")

---

## Updating These Patterns

These patterns should stay in sync with `domain-ownership.json`. When that file is updated:

1. Check if new teams/pods were added
2. Extract keywords from any new `product_surfaces`
3. Add any new `package_ownership` mappings
4. Update compliance/legal contacts if changed

The `sync_config` in domain-ownership.json indicates weekly refresh — consider automating pattern extraction.
