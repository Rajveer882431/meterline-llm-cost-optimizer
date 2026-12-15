# Metrics

## North Star

**Qualified reports shared per week** is the North Star. It means a visitor entered meaningful usage, received a useful answer, and chose to share it. This aligns with both product value and the lead-generation loop better than daily active users.

## Input metrics

1. **Workload completion rate:** visitors who submit valid usage lines divided by visitors who begin the form.
2. **Report-to-email rate:** reports followed by a successful lead submission.
3. **High-savings report share rate:** reports above $1,000/month that are copied or sent.

## Instrumentation

First instrument page view, form started, AI extraction success/fallback, report calculated, report viewed, report link copied, email submitted, and call-booking completion. Capture anonymized provider, task type, quality requirement, and savings band—not raw prompt text or email.

## Direction change

Change direction if fewer than 20% of started workloads become completed reports for four consecutive weeks, or if fewer than 5% of reports above $1,000/month produce a qualified call. That would indicate a trust, accuracy, or targeting problem rather than a traffic problem.
