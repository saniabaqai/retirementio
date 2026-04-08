-- =============================================================================
-- APA DASHBOARD QUERIES — Production BigQuery
-- =============================================================================
-- Source tables:
--   data-gl.glproductionview.plan_tasks        (task data)
--   data-gl.glproductionview.dc_plans          (plan attributes: contribution_arrangement, active/terminated dates)
--   data-gl.glproductionview.sponsors          (tenant_identifier)
--
-- Join path: plan_tasks.plan_id → dc_plans.id, dc_plans.sponsor_id → sponsors.id
-- All queries use America/New_York timezone to match Looker behavior.
-- Validated 2026-04-08 against live BigQuery.
-- =============================================================================

-- Shared constants (for reference):
--   TASK KEYS (all 5):
--     'Compliance::CompensationCollection::Public::DcParticipantSeiCompensationCollectionTasker'
--     'DcParticipantCompensationUpdateTasker'
--     'DcParticipantComplianceRefundTasker'
--     'DcPlanAnnualCompanyInfoTasker'
--     'ProfitSharingProposalTasker'
--   CONTRIBUTION ARRANGEMENTS: 'aca', 'eaca', 'qaca'
--   TENANTS: 'acc', 'gdl'
-- =============================================================================


-- -----------------------------------------------------------------------------
-- TILE 1: Overall Task Launch
-- All 5 task types launched in 2026 (for plan year 2025)
-- Output: Count of tasks launched, grouped by pending date
-- -----------------------------------------------------------------------------
SELECT
    DATE(pending_state_at, 'America/New_York')  AS pending_state_date,
    COUNT(DISTINCT id)                           AS tasks_launched
FROM `data-gl.glproductionview.apa_plan_tasks`
WHERE key IN (
        'Compliance::CompensationCollection::Public::DcParticipantSeiCompensationCollectionTasker',
        'DcParticipantCompensationUpdateTasker',
        'DcParticipantComplianceRefundTasker',
        'DcPlanAnnualCompanyInfoTasker',
        'ProfitSharingProposalTasker'
    )
    AND plan_year = 2025
    AND (state <> 'canceled' OR state IS NULL)
    AND pending_state_at >= TIMESTAMP('2026-01-01 00:00:00', 'America/New_York')
    AND contribution_arrangement IN ('aca', 'eaca', 'qaca')
    AND tenant_identifier IN ('acc', 'gdl')
    -- Company Info special logic: only count if plan was active in 2025
    AND (
        (
            key = 'DcPlanAnnualCompanyInfoTasker'
            AND TIMESTAMP_TRUNC(active_state_at, DAY, 'America/New_York')
                <= TIMESTAMP_TRUNC(pending_state_at, DAY, 'America/New_York')
            AND EXTRACT(YEAR FROM active_state_at AT TIME ZONE 'America/New_York') <= 2025
            AND active_state_at IS NOT NULL
            AND (
                EXTRACT(YEAR FROM terminated_state_at AT TIME ZONE 'America/New_York') >= 2026
                OR terminated_state_at IS NULL
            )
        )
        OR key != 'DcPlanAnnualCompanyInfoTasker'
    )
GROUP BY 1
ORDER BY 1;


-- -----------------------------------------------------------------------------
-- TILE 2: Overall Task Completion (YoY Pacing)
-- All 5 task types — completed tasks, paced vs. same point in prior year
-- Output: Count of tasks completed, grouped by completed date, by plan year
-- -----------------------------------------------------------------------------
SELECT
    EXTRACT(YEAR FROM DATE(pending_state_at, 'America/New_York')) AS pending_year,
    plan_year,
    DATE(completed_state_at, 'America/New_York')                  AS completed_state_date,
    COUNT(DISTINCT id)                                             AS tasks_completed
FROM `data-gl.glproductionview.apa_plan_tasks`
WHERE key IN (
        'Compliance::CompensationCollection::Public::DcParticipantSeiCompensationCollectionTasker',
        'DcParticipantCompensationUpdateTasker',
        'DcParticipantComplianceRefundTasker',
        'DcPlanAnnualCompanyInfoTasker',
        'ProfitSharingProposalTasker'
    )
    AND plan_year IN (2024, 2025)
    AND (state <> 'canceled' OR state IS NULL)
    AND completed_state_at IS NOT NULL
    AND contribution_arrangement IN ('aca', 'eaca', 'qaca')
    AND tenant_identifier IN ('acc', 'gdl')
    -- YoY year-band filter: plan_year 2024 tasks pending in 2025, plan_year 2025 tasks pending in 2026
    AND (
        (plan_year = 2024 AND EXTRACT(YEAR FROM DATE(pending_state_at, 'America/New_York')) >= 2025)
        OR (plan_year = 2025 AND EXTRACT(YEAR FROM DATE(pending_state_at, 'America/New_York')) >= 2026)
    )
    -- Pacing filter: only include completions that are <= today's day-of-year equivalent
    -- "days into the year at completion" <= "days into 2026 as of today"
    AND DATE_DIFF(
            DATE(completed_state_at, 'America/New_York'),
            DATE(EXTRACT(YEAR FROM DATE(completed_state_at, 'America/New_York')), 1, 1),
            DAY
        )
        <= DATE_DIFF(CURRENT_DATE('America/New_York'), DATE(2026, 1, 1), DAY)
GROUP BY 1, 2, 3
ORDER BY 1, 2, 3;


-- -----------------------------------------------------------------------------
-- TILE 3: Company Info Task Launch
-- DcPlanAnnualCompanyInfoTasker only — plans active in 2025, not yet terminated
-- Output: Count of tasks launched
-- -----------------------------------------------------------------------------
SELECT
    DATE(pending_state_at, 'America/New_York')  AS pending_state_date,
    COUNT(DISTINCT id)                           AS tasks_launched
FROM `data-gl.glproductionview.apa_plan_tasks`
WHERE key = 'DcPlanAnnualCompanyInfoTasker'
    AND plan_year = 2025
    AND (state <> 'canceled' OR state IS NULL)
    AND pending_state_at >= TIMESTAMP('2026-01-01 00:00:00', 'America/New_York')
    AND contribution_arrangement IN ('aca', 'eaca', 'qaca')
    AND tenant_identifier IN ('acc', 'gdl')
    -- Plan must have been active in 2025
    AND TIMESTAMP_TRUNC(active_state_at, DAY, 'America/New_York')
        <= TIMESTAMP_TRUNC(pending_state_at, DAY, 'America/New_York')
    AND EXTRACT(YEAR FROM active_state_at AT TIME ZONE 'America/New_York') <= 2025
    AND active_state_at IS NOT NULL
    -- Plan not terminated (or terminated in 2026+)
    AND (
        EXTRACT(YEAR FROM terminated_state_at AT TIME ZONE 'America/New_York') >= 2026
        OR terminated_state_at IS NULL
    )
GROUP BY 1
ORDER BY 1;


-- -----------------------------------------------------------------------------
-- TILE 4: Company Info Task Completion (YoY Pacing)
-- DcPlanAnnualCompanyInfoTasker only — completed, paced vs. prior year
-- Output: Count completed, by plan year
-- -----------------------------------------------------------------------------
SELECT
    plan_year,
    DATE(completed_state_at, 'America/New_York')  AS completed_state_date,
    COUNT(DISTINCT id)                             AS tasks_completed
FROM `data-gl.glproductionview.apa_plan_tasks`
WHERE key = 'DcPlanAnnualCompanyInfoTasker'
    AND plan_year IN (2024, 2025)
    AND (state <> 'canceled' OR state IS NULL)
    AND completed_state_at IS NOT NULL
    AND contribution_arrangement IN ('aca', 'eaca', 'qaca')
    AND tenant_identifier IN ('acc', 'gdl')
    AND (
        (plan_year = 2024 AND EXTRACT(YEAR FROM DATE(pending_state_at, 'America/New_York')) >= 2025)
        OR (plan_year = 2025 AND EXTRACT(YEAR FROM DATE(pending_state_at, 'America/New_York')) >= 2026)
    )
    AND DATE_DIFF(
            DATE(completed_state_at, 'America/New_York'),
            DATE(EXTRACT(YEAR FROM DATE(completed_state_at, 'America/New_York')), 1, 1),
            DAY
        )
        <= DATE_DIFF(CURRENT_DATE('America/New_York'), DATE(2026, 1, 1), DAY)
GROUP BY 1, 2
ORDER BY 1, 2;


-- -----------------------------------------------------------------------------
-- TILE 5: Compensation Collection Task Launch
-- DcParticipantCompensationUpdateTasker only
-- Output: Count of tasks launched
-- -----------------------------------------------------------------------------
SELECT
    DATE(pending_state_at, 'America/New_York')  AS pending_state_date,
    COUNT(DISTINCT id)                           AS tasks_launched
FROM `data-gl.glproductionview.apa_plan_tasks`
WHERE key = 'DcParticipantCompensationUpdateTasker'
    AND plan_year = 2025
    AND (state <> 'canceled' OR state IS NULL)
    AND pending_state_at >= TIMESTAMP('2026-01-01 00:00:00', 'America/New_York')
    AND contribution_arrangement IN ('aca', 'eaca', 'qaca')
    AND tenant_identifier IN ('acc', 'gdl')
GROUP BY 1
ORDER BY 1;


-- -----------------------------------------------------------------------------
-- TILE 6: Compensation Collection Task Completion (YoY Pacing)
-- DcParticipantCompensationUpdateTasker only
-- Output: Count completed, by plan year
-- -----------------------------------------------------------------------------
SELECT
    plan_year,
    DATE(completed_state_at, 'America/New_York')  AS completed_state_date,
    COUNT(DISTINCT id)                             AS tasks_completed
FROM `data-gl.glproductionview.apa_plan_tasks`
WHERE key = 'DcParticipantCompensationUpdateTasker'
    AND plan_year IN (2024, 2025)
    AND (state <> 'canceled' OR state IS NULL)
    AND completed_state_at IS NOT NULL
    AND contribution_arrangement IN ('aca', 'eaca', 'qaca')
    AND tenant_identifier IN ('acc', 'gdl')
    AND (
        (plan_year = 2024 AND EXTRACT(YEAR FROM DATE(pending_state_at, 'America/New_York')) >= 2025)
        OR (plan_year = 2025 AND EXTRACT(YEAR FROM DATE(pending_state_at, 'America/New_York')) >= 2026)
    )
    AND DATE_DIFF(
            DATE(completed_state_at, 'America/New_York'),
            DATE(EXTRACT(YEAR FROM DATE(completed_state_at, 'America/New_York')), 1, 1),
            DAY
        )
        <= DATE_DIFF(CURRENT_DATE('America/New_York'), DATE(2026, 1, 1), DAY)
GROUP BY 1, 2
ORDER BY 1, 2;


-- -----------------------------------------------------------------------------
-- TILE 7: SEI Compensation Collection Task Launch
-- Compliance::CompensationCollection::Public::DcParticipantSeiCompensationCollectionTasker
-- Output: Count of tasks launched
-- -----------------------------------------------------------------------------
SELECT
    DATE(pending_state_at, 'America/New_York')  AS pending_state_date,
    COUNT(DISTINCT id)                           AS tasks_launched
FROM `data-gl.glproductionview.apa_plan_tasks`
WHERE key = 'Compliance::CompensationCollection::Public::DcParticipantSeiCompensationCollectionTasker'
    AND plan_year = 2025
    AND (state <> 'canceled' OR state IS NULL)
    AND pending_state_at >= TIMESTAMP('2026-01-01 00:00:00', 'America/New_York')
    AND contribution_arrangement IN ('aca', 'eaca', 'qaca')
    AND tenant_identifier IN ('acc', 'gdl')
GROUP BY 1
ORDER BY 1;


-- -----------------------------------------------------------------------------
-- TILE 8: SEI Compensation Collection Task Completion (YoY Pacing)
-- Compliance::CompensationCollection::Public::DcParticipantSeiCompensationCollectionTasker
-- Output: Count completed, by plan year
-- -----------------------------------------------------------------------------
SELECT
    plan_year,
    DATE(completed_state_at, 'America/New_York')  AS completed_state_date,
    COUNT(DISTINCT id)                             AS tasks_completed
FROM `data-gl.glproductionview.apa_plan_tasks`
WHERE key = 'Compliance::CompensationCollection::Public::DcParticipantSeiCompensationCollectionTasker'
    AND plan_year IN (2024, 2025)
    AND (state <> 'canceled' OR state IS NULL)
    AND completed_state_at IS NOT NULL
    AND contribution_arrangement IN ('aca', 'eaca', 'qaca')
    AND tenant_identifier IN ('acc', 'gdl')
    AND (
        (plan_year = 2024 AND EXTRACT(YEAR FROM DATE(pending_state_at, 'America/New_York')) >= 2025)
        OR (plan_year = 2025 AND EXTRACT(YEAR FROM DATE(pending_state_at, 'America/New_York')) >= 2026)
    )
    AND DATE_DIFF(
            DATE(completed_state_at, 'America/New_York'),
            DATE(EXTRACT(YEAR FROM DATE(completed_state_at, 'America/New_York')), 1, 1),
            DAY
        )
        <= DATE_DIFF(CURRENT_DATE('America/New_York'), DATE(2026, 1, 1), DAY)
GROUP BY 1, 2
ORDER BY 1, 2;


-- -----------------------------------------------------------------------------
-- TILE 9: Compliance Refund Task Launch
-- DcParticipantComplianceRefundTasker only
-- Output: Count of tasks launched
-- -----------------------------------------------------------------------------
SELECT
    DATE(pending_state_at, 'America/New_York')  AS pending_state_date,
    COUNT(DISTINCT id)                           AS tasks_launched
FROM `data-gl.glproductionview.apa_plan_tasks`
WHERE key = 'DcParticipantComplianceRefundTasker'
    AND plan_year = 2025
    AND (state <> 'canceled' OR state IS NULL)
    AND pending_state_at >= TIMESTAMP('2026-01-01 00:00:00', 'America/New_York')
    AND contribution_arrangement IN ('aca', 'eaca', 'qaca')
    AND tenant_identifier IN ('acc', 'gdl')
GROUP BY 1
ORDER BY 1;


-- -----------------------------------------------------------------------------
-- TILE 10: Compliance Refund Task Completion (YoY Pacing)
-- DcParticipantComplianceRefundTasker only
-- Output: Count completed, by plan year
-- -----------------------------------------------------------------------------
SELECT
    plan_year,
    DATE(completed_state_at, 'America/New_York')  AS completed_state_date,
    COUNT(DISTINCT id)                             AS tasks_completed
FROM `data-gl.glproductionview.apa_plan_tasks`
WHERE key = 'DcParticipantComplianceRefundTasker'
    AND plan_year IN (2024, 2025)
    AND (state <> 'canceled' OR state IS NULL)
    AND completed_state_at IS NOT NULL
    AND contribution_arrangement IN ('aca', 'eaca', 'qaca')
    AND tenant_identifier IN ('acc', 'gdl')
    AND (
        (plan_year = 2024 AND EXTRACT(YEAR FROM DATE(pending_state_at, 'America/New_York')) >= 2025)
        OR (plan_year = 2025 AND EXTRACT(YEAR FROM DATE(pending_state_at, 'America/New_York')) >= 2026)
    )
    AND DATE_DIFF(
            DATE(completed_state_at, 'America/New_York'),
            DATE(EXTRACT(YEAR FROM DATE(completed_state_at, 'America/New_York')), 1, 1),
            DAY
        )
        <= DATE_DIFF(CURRENT_DATE('America/New_York'), DATE(2026, 1, 1), DAY)
GROUP BY 1, 2
ORDER BY 1, 2;


-- -----------------------------------------------------------------------------
-- TILE 11: Profit Sharing Task Launch
-- ProfitSharingProposalTasker only
-- Output: Count of tasks launched
-- -----------------------------------------------------------------------------
SELECT
    DATE(pending_state_at, 'America/New_York')  AS pending_state_date,
    COUNT(DISTINCT id)                           AS tasks_launched
FROM `data-gl.glproductionview.apa_plan_tasks`
WHERE key = 'ProfitSharingProposalTasker'
    AND plan_year = 2025
    AND (state <> 'canceled' OR state IS NULL)
    AND pending_state_at >= TIMESTAMP('2026-01-01 00:00:00', 'America/New_York')
    AND contribution_arrangement IN ('aca', 'eaca', 'qaca')
    AND tenant_identifier IN ('acc', 'gdl')
GROUP BY 1
ORDER BY 1;


-- -----------------------------------------------------------------------------
-- TILE 12: Profit Sharing Task Completion (YoY Pacing)
-- ProfitSharingProposalTasker only
-- Output: Count completed, by plan year
-- -----------------------------------------------------------------------------
SELECT
    plan_year,
    DATE(completed_state_at, 'America/New_York')  AS completed_state_date,
    COUNT(DISTINCT id)                             AS tasks_completed
FROM `data-gl.glproductionview.apa_plan_tasks`
WHERE key = 'ProfitSharingProposalTasker'
    AND plan_year IN (2024, 2025)
    AND (state <> 'canceled' OR state IS NULL)
    AND completed_state_at IS NOT NULL
    AND contribution_arrangement IN ('aca', 'eaca', 'qaca')
    AND tenant_identifier IN ('acc', 'gdl')
    AND (
        (plan_year = 2024 AND EXTRACT(YEAR FROM DATE(pending_state_at, 'America/New_York')) >= 2025)
        OR (plan_year = 2025 AND EXTRACT(YEAR FROM DATE(pending_state_at, 'America/New_York')) >= 2026)
    )
    AND DATE_DIFF(
            DATE(completed_state_at, 'America/New_York'),
            DATE(EXTRACT(YEAR FROM DATE(completed_state_at, 'America/New_York')), 1, 1),
            DAY
        )
        <= DATE_DIFF(CURRENT_DATE('America/New_York'), DATE(2026, 1, 1), DAY)
GROUP BY 1, 2
ORDER BY 1, 2;


-- =============================================================================
-- CONSOLIDATED WoW QUERIES (validated 2026-04-08)
-- =============================================================================
-- These 2 queries replace the 12 tile queries above for week-over-week reporting.
-- They use the correct table names and JOINs.
-- Weekly bucketing uses ISO weeks (Monday–Sunday) in America/New_York timezone.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- QUERY A: Weekly Launches — All Task Types, by Tenant
-- (consolidated Tiles 1,3,5,7,9,11)
-- Returns: tenant, task_type, week_start, weekly_launched, cumulative_launched
-- "Overall" row and "Combined" tenant are computed in post-processing.
-- -----------------------------------------------------------------------------
WITH launch_daily AS (
    SELECT
        s.tenant_identifier AS tenant,
        pt.key AS task_type,
        DATE(pt.pending_state_at, 'America/New_York') AS launch_date,
        COUNT(DISTINCT pt.id) AS daily_launched
    FROM `data-gl.glproductionview.plan_tasks` pt
    JOIN `data-gl.glproductionview.dc_plans` dp ON pt.plan_id = dp.id
    JOIN `data-gl.glproductionview.sponsors` s ON dp.sponsor_id = s.id
    WHERE pt.key IN (
            'Compliance::CompensationCollection::Public::DcParticipantSeiCompensationCollectionTasker',
            'DcParticipantCompensationUpdateTasker',
            'DcParticipantComplianceRefundTasker',
            'DcPlanAnnualCompanyInfoTasker',
            'ProfitSharingProposalTasker'
        )
        AND pt.plan_year = 2025
        AND (pt.state <> 'canceled' OR pt.state IS NULL)
        AND pt.pending_state_at >= TIMESTAMP('2026-01-01 00:00:00', 'America/New_York')
        AND dp.contribution_arrangement IN ('aca', 'eaca', 'qaca')
        AND s.tenant_identifier IN ('acc', 'gdl')
        -- Company Info special logic
        AND (
            (
                pt.key = 'DcPlanAnnualCompanyInfoTasker'
                AND TIMESTAMP_TRUNC(dp.active_state_at, DAY, 'America/New_York')
                    <= TIMESTAMP_TRUNC(pt.pending_state_at, DAY, 'America/New_York')
                AND EXTRACT(YEAR FROM dp.active_state_at AT TIME ZONE 'America/New_York') <= 2025
                AND dp.active_state_at IS NOT NULL
                AND (
                    EXTRACT(YEAR FROM dp.terminated_state_at AT TIME ZONE 'America/New_York') >= 2026
                    OR dp.terminated_state_at IS NULL
                )
            )
            OR pt.key != 'DcPlanAnnualCompanyInfoTasker'
        )
    GROUP BY 1, 2, 3
),
launch_weekly AS (
    SELECT
        tenant,
        task_type,
        DATE_TRUNC(launch_date, ISOWEEK) AS week_start,
        SUM(daily_launched) AS weekly_launched
    FROM launch_daily
    GROUP BY 1, 2, 3
)
SELECT
    tenant,
    task_type,
    week_start,
    weekly_launched,
    SUM(weekly_launched) OVER (
        PARTITION BY tenant, task_type ORDER BY week_start
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS cumulative_launched,
    LAG(weekly_launched) OVER (
        PARTITION BY tenant, task_type ORDER BY week_start
    ) AS prior_week_launched
FROM launch_weekly
ORDER BY tenant, task_type, week_start;


-- -----------------------------------------------------------------------------
-- QUERY B: Weekly Completions — All Task Types, by Tenant, YoY Pacing
-- (consolidated Tiles 2,4,6,8,10,12)
-- Returns: tenant, task_type, plan_year, week_start, weekly_completed, cumulative_completed
-- -----------------------------------------------------------------------------
WITH completion_daily AS (
    SELECT
        s.tenant_identifier AS tenant,
        pt.key AS task_type,
        pt.plan_year,
        DATE(pt.completed_state_at, 'America/New_York') AS completion_date,
        COUNT(DISTINCT pt.id) AS daily_completed
    FROM `data-gl.glproductionview.plan_tasks` pt
    JOIN `data-gl.glproductionview.dc_plans` dp ON pt.plan_id = dp.id
    JOIN `data-gl.glproductionview.sponsors` s ON dp.sponsor_id = s.id
    WHERE pt.key IN (
            'Compliance::CompensationCollection::Public::DcParticipantSeiCompensationCollectionTasker',
            'DcParticipantCompensationUpdateTasker',
            'DcParticipantComplianceRefundTasker',
            'DcPlanAnnualCompanyInfoTasker',
            'ProfitSharingProposalTasker'
        )
        AND pt.plan_year IN (2024, 2025)
        AND (pt.state <> 'canceled' OR pt.state IS NULL)
        AND pt.completed_state_at IS NOT NULL
        AND dp.contribution_arrangement IN ('aca', 'eaca', 'qaca')
        AND s.tenant_identifier IN ('acc', 'gdl')
        -- YoY year-band filter
        AND (
            (pt.plan_year = 2024 AND EXTRACT(YEAR FROM DATE(pt.pending_state_at, 'America/New_York')) >= 2025)
            OR (pt.plan_year = 2025 AND EXTRACT(YEAR FROM DATE(pt.pending_state_at, 'America/New_York')) >= 2026)
        )
        -- Pacing filter: only completions <= today's day-of-year equivalent
        AND DATE_DIFF(
                DATE(pt.completed_state_at, 'America/New_York'),
                DATE(EXTRACT(YEAR FROM DATE(pt.completed_state_at, 'America/New_York')), 1, 1),
                DAY
            )
            <= DATE_DIFF(CURRENT_DATE('America/New_York'), DATE(2026, 1, 1), DAY)
    GROUP BY 1, 2, 3, 4
),
completion_weekly AS (
    SELECT
        tenant,
        task_type,
        plan_year,
        DATE_TRUNC(completion_date, ISOWEEK) AS week_start,
        SUM(daily_completed) AS weekly_completed
    FROM completion_daily
    GROUP BY 1, 2, 3, 4
)
SELECT
    tenant,
    task_type,
    plan_year,
    week_start,
    weekly_completed,
    SUM(weekly_completed) OVER (
        PARTITION BY tenant, task_type, plan_year ORDER BY week_start
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS cumulative_completed,
    LAG(weekly_completed) OVER (
        PARTITION BY tenant, task_type, plan_year ORDER BY week_start
    ) AS prior_week_completed
FROM completion_weekly
ORDER BY tenant, task_type, plan_year, week_start;
