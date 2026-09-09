-- 1. Overall churn rate (%)
SELECT
    ROUND(AVG(CASE WHEN Churn = 'Yes' THEN 1.0 ELSE 0.0 END) * 100, 2) AS churn_rate_pct
FROM customers;

-- 2. Churn rate by Contract, ordered descending
SELECT
    Contract,
    ROUND(AVG(CASE WHEN Churn = 'Yes' THEN 1.0 ELSE 0.0 END) * 100, 2) AS churn_rate_pct
FROM customers
GROUP BY Contract
ORDER BY churn_rate_pct DESC;

-- 3. Churn rate by InternetService
SELECT
    InternetService,
    ROUND(AVG(CASE WHEN Churn = 'Yes' THEN 1.0 ELSE 0.0 END) * 100, 2) AS churn_rate_pct
FROM customers
GROUP BY InternetService
ORDER BY churn_rate_pct DESC;

-- 4. Average tenure and MonthlyCharges grouped by Churn
SELECT
    Churn,
    ROUND(AVG(tenure), 2) AS average_tenure,
    ROUND(AVG(MonthlyCharges), 2) AS average_monthly_charges
FROM customers
GROUP BY Churn;

-- 5. Top 5 customer segments (Contract + InternetService) by churn rate
SELECT
    Contract,
    InternetService,
    COUNT(*) AS customer_count,
    ROUND(AVG(CASE WHEN Churn = 'Yes' THEN 1.0 ELSE 0.0 END) * 100, 2) AS churn_rate_pct
FROM customers
GROUP BY Contract, InternetService
ORDER BY churn_rate_pct DESC
LIMIT 5;
