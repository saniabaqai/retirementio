# Dependency Detection Patterns

This file defines the keyword patterns used to detect potential cross-team dependencies.

## Pattern Format

Each pattern has:
- **Keywords** — Words/phrases that trigger the match
- **Domain** — The domain this maps to
- **Confidence boost** — Additional signals that increase confidence

## Core Patterns

### Money / Payments

```yaml
keywords:
  - payment
  - payments
  - money movement
  - ACH
  - wire
  - bank account
  - direct deposit
  - wallet
  - ledger
  - funds
  - disbursement
domain: Payments
likely_teams: [Money, Business Money, Consumer Money]
confidence_boost:
  - mentions dollar amounts
  - mentions timing (same-day, next-day)
```

### Payroll

```yaml
keywords:
  - payroll
  - pay run
  - paycheck
  - wage
  - salary
  - garnishment
  - deduction
  - earnings
  - gross pay
  - net pay
domain: Payroll Processing
likely_teams: [Payroll, Payroll Prep]
confidence_boost:
  - mentions tax
  - mentions frequency (weekly, biweekly)
```

### Tax / Compliance

```yaml
keywords:
  - tax
  - W-2
  - W-4
  - 1099
  - filing
  - withholding
  - jurisdiction
  - compliance
  - regulatory
  - IRS
  - state agency
domain: Tax & Compliance
likely_teams: [Compliance, Tax]
confidence_boost:
  - mentions specific form numbers
  - mentions deadlines
```

### Benefits

```yaml
keywords:
  - benefits
  - health insurance
  - medical
  - dental
  - vision
  - 401k
  - retirement
  - FSA
  - HSA
  - open enrollment
  - carrier
domain: Benefits
likely_teams: [Benefits, Health Insurance, Retirement, 401k]
confidence_boost:
  - mentions carrier names
  - mentions plan types
```

### Time & Attendance

```yaml
keywords:
  - time tracking
  - timesheet
  - clock in
  - clock out
  - PTO
  - time off
  - attendance
  - schedule
  - scheduling
  - shift
  - hours worked
  - overtime
domain: Time & Attendance
likely_teams: [Time, Time & Attendance, Time - Scheduling]
confidence_boost:
  - mentions approval workflow
  - mentions hourly employees
```

### Onboarding

```yaml
keywords:
  - onboarding
  - new hire
  - I-9
  - E-Verify
  - offer letter
  - background check
  - first day
  - welcome
domain: Employee Onboarding
likely_teams: [Hiring & Onboarding]
confidence_boost:
  - mentions documents
  - mentions checklist
```

### Platform / Infrastructure

```yaml
keywords:
  - API
  - integration
  - platform
  - infrastructure
  - performance
  - scalability
  - reliability
  - authentication
  - authorization
  - SSO
domain: Platform
likely_teams: [R&D Platform, CoreX, AIT]
confidence_boost:
  - mentions technical terms
  - mentions SLA
```

### Mobile

```yaml
keywords:
  - mobile
  - iOS
  - Android
  - app
  - push notification
  - mobile app
domain: Mobile
likely_teams: [Mobile Core]
confidence_boost:
  - mentions app store
  - mentions device
```

## Adding New Patterns

When you identify a new domain or pattern:
1. Add it to this file following the format above
2. Update `domain-ownership.json` if needed
3. Test with a few sample initiatives
