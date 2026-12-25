---
description: Metric-driven optimization loop (e.g., "CI P90 < 5 min" or "page load < 500ms")
---

Optimize the target metric specified in `$ARGUMENTS`:

1. **Measure baseline first:** Run the exact benchmark/profiler command and
   record the current baseline value (e.g., P50/P90 duration, bundle size, test
   runtime).
2. **Identify top bottlenecks:** Profile where time/resources actually go—do not
   guess or micro-optimize cold paths.
3. **Iterate toward the target:** Apply focused, high-leverage optimizations one
   at a time, re-measuring after each change and reverting anything that does
   not move the metric.
4. **Verify correctness:** Run `verify-app` to prove behavior and tests remain
   intact after optimization.
5. **Report before vs. after:** Present the exact baseline measurement, final
   measurement, commands run, and key changes that drove the gain.
