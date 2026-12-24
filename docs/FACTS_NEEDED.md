# Facts Needed from Owner (Sani Kumar)

These questions are intentionally left unanswered on the live site and case study pages so that zero facts or metrics are invented. Once you confirm any answer, it can be added directly to the portfolio and case studies.

## TypeSider Platform (`case-studies/typesider.html`)
1. **Scale / Users**: How many registered or active users does the live desktop platform have (approximate range is fine if public)?
2. **Reward Expiry Scheduling**: How is auto-expiry of unclaimed rewards implemented (e.g., background `IHostedService`/cron job, MySQL event, or lazy expiry check on read/redeem)?
3. **Dual-Server Time Sync**: Which two time sources are compared (e.g., application server UTC + database UTC, or an external NTP/gift-card partner timestamp)?
4. **High-Level Schema**: Which core tables can be named publicly at a high level (e.g., `Users`, `Rewards`, `RewardTransactions`, `Referrals`, `Sessions`) without exposing proprietary details?
5. **Hardest Technical Problem**: What was the hardest backend bug or edge case you solved (e.g., race conditions during concurrent reward claims, clock drift, idempotency on gift-card API retries)?
6. **Mobile Rollout**: Is there a public store link, beta link, or target milestone for the mobile app rollout?

## HOOSSH CRM & Field Sales Platform (`case-studies/hoossh.html`)
7. **Query Optimisation Impact**: What query or workflow was slow before optimisation, what change fixed it (indexing, query rewrite, stored procedure, pagination), and what measurable improvement did you observe?
8. **Scale / Usage**: Roughly how many records, field reps, or organisations did the CRM handle (if safe to share publicly)?
9. **Specific Modules Owned**: Which backend modules or REST API endpoints did you personally build or own (e.g., lead tracking, check-ins, order pipelines, analytics reports)?
10. **Emerging Star Award**: What specific contribution or milestone led to the "Emerging Star of the Month" award at HOOSSH, and what month/year was it awarded?

## General
11. **Contact Form Endpoint**: Do you want to keep `mailto:` drafts or switch to a form delivery endpoint (e.g., Formspree URL)?
12. **Public Backend Repos**: Do you have any public C# / ASP.NET Core repositories you want featured alongside the frontend demos (`WeatherSense`, `Digital Clock`, `Pixabay Image Browser`)?
