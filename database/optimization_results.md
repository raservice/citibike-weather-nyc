Database Optimization Results



Original runtimes:

Q4 original runtime = 27 sec

Q7 original runtime = 42 sec

Q8 original runtime = 7 sec



Optimized runtimes:

Q4 optimized runtime = 440 ms

Q7 optimized runtime = 424 ms

Q8 optimized runtime = 430 ms



Optimization used:

\- Indexes on base tables and materialized views.

\- Materialized views used as cached/precomputed query results.

\- Backend should read from the materialized views instead of rerunning the full original queries.



Main report examples:

\- Q4: 27 sec to 440 ms

\- Q7: 42 sec to 424 ms

