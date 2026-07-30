Backend Handoff - Database Queries by Page







==================================================

Page 1: Dashboard

==================================================



Purpose:

Shows overall Citi Bike ridership and weather trends.



\--------------------------------------------------

Feature: Total Rides Card

Suggested route: /dashboard/total-rides

Source: trip



SQL:



SELECT COUNT(\*) AS total\_rides

FROM trip;





\--------------------------------------------------

Feature: Average Trip Duration Card

Suggested route: /dashboard/average-duration

Source: trip



SQL:



SELECT

&#x20;   ROUND(

&#x20;       AVG(EXTRACT(EPOCH FROM (ended\_at - started\_at)) / 60.0)::numeric,

&#x20;       2

&#x20;   ) AS avg\_duration\_minutes

FROM trip

WHERE EXTRACT(EPOCH FROM (ended\_at - started\_at)) / 60.0 BETWEEN 1 AND 180;





\--------------------------------------------------

Feature: Temperature Range Card

Suggested route: /dashboard/temperature-range

Source: daily\_weather



SQL:



SELECT

&#x20;   MIN(tmin) AS min\_temperature,

&#x20;   MAX(tmax) AS max\_temperature

FROM daily\_weather;





\--------------------------------------------------

Feature: Ridership Volume vs Temperature Chart

Suggested route: /dashboard/ridership-temperature

Source: trip, daily\_weather



SQL:



SELECT

&#x20;   t.started\_at::date AS ride\_date,

&#x20;   COUNT(\*) AS total\_rides,

&#x20;   ROUND(AVG((w.tmax + w.tmin) / 2.0)::numeric, 2) AS avg\_temperature

FROM trip t

JOIN daily\_weather w

&#x20; ON t.started\_at::date = w.weather\_date

GROUP BY t.started\_at::date

ORDER BY ride\_date;





\--------------------------------------------------

Feature: Ridership Outlook / Weather Summary

Suggested route: /dashboard/ridership-outlook

Source: trip, daily\_weather



SQL:



SELECT

&#x20;   t.started\_at::date AS ride\_date,

&#x20;   COUNT(\*) AS total\_rides,

&#x20;   ROUND(AVG((w.tmax + w.tmin) / 2.0)::numeric, 2) AS avg\_temperature,

&#x20;   MAX(w.precipitation) AS precipitation,

&#x20;   MAX(w.snow) AS snow,

&#x20;   MAX(w.wind\_speed) AS wind\_speed

FROM trip t

JOIN daily\_weather w

&#x20; ON t.started\_at::date = w.weather\_date

GROUP BY t.started\_at::date

ORDER BY ride\_date;





==================================================

Page 2: Trip Planner

==================================================



Purpose:

Lets the user select a start station and destination station, then shows historical route information.



\--------------------------------------------------

Feature: Start Station / Destination Station Dropdowns

Suggested route: /stations

Source: station



SQL:



SELECT

&#x20;   station\_id,

&#x20;   station\_name,

&#x20;   latitude,

&#x20;   longitude

FROM station

ORDER BY station\_name;





\--------------------------------------------------

Feature: Selected Route Coordinates

Suggested route: /routes/coordinates

Source: station



SQL:



SELECT

&#x20;   station\_id,

&#x20;   station\_name,

&#x20;   latitude,

&#x20;   longitude

FROM station

WHERE station\_id IN ($1, $2);





\--------------------------------------------------

Feature: Estimated Travel Time / Weather Impact

Suggested route: /routes/weather-impact

Source: route\_weather\_impact\_mv



SQL:



SELECT

&#x20;   start\_station\_id,

&#x20;   end\_station\_id,

&#x20;   start\_station,

&#x20;   end\_station,

&#x20;   good\_weather\_trips,

&#x20;   bad\_weather\_trips,

&#x20;   good\_weather\_avg\_minutes,

&#x20;   bad\_weather\_avg\_minutes,

&#x20;   pct\_duration\_increase

FROM route\_weather\_impact\_mv

WHERE start\_station\_id = $1

&#x20; AND end\_station\_id = $2;





\--------------------------------------------------

Feature: Route Recommendation Text

Suggested route: /routes/recommendation

Source: route\_weather\_impact\_mv



SQL:



SELECT

&#x20;   start\_station,

&#x20;   end\_station,

&#x20;   good\_weather\_avg\_minutes,

&#x20;   bad\_weather\_avg\_minutes,

&#x20;   pct\_duration\_increase,

&#x20;   CASE

&#x20;       WHEN pct\_duration\_increase >= 25 THEN

&#x20;           'Travel time is much higher during bad weather. Consider allowing extra time.'

&#x20;       WHEN pct\_duration\_increase >= 10 THEN

&#x20;           'Travel time is moderately higher during bad weather. Allow some extra time.'

&#x20;       ELSE

&#x20;           'This route is not strongly affected by bad weather based on historical data.'

&#x20;   END AS recommendation

FROM route\_weather\_impact\_mv

WHERE start\_station\_id = $1

&#x20; AND end\_station\_id = $2;





==================================================

Page 3: Station Forecast

==================================================



Purpose:

Lets the user search for a station and view historical demand behavior under different weather conditions.



\--------------------------------------------------

Feature: Station Search

Suggested route: /stations

Source: station



SQL:



SELECT

&#x20;   station\_id,

&#x20;   station\_name,

&#x20;   latitude,

&#x20;   longitude

FROM station

ORDER BY station\_name;





\--------------------------------------------------

Feature: Selected Station Details

Suggested route: /stations/:station\_id

Source: station



SQL:



SELECT

&#x20;   station\_id,

&#x20;   station\_name,

&#x20;   latitude,

&#x20;   longitude

FROM station

WHERE station\_id = $1;





\--------------------------------------------------

Feature: Peak Departure Hour by Weather Type

Suggested route: /stations/peak-hours

Source: station\_peak\_hours\_mv



SQL:



SELECT

&#x20;   start\_station\_id,

&#x20;   station\_name,

&#x20;   weather\_type,

&#x20;   departure\_hour,

&#x20;   departures

FROM station\_peak\_hours\_mv

WHERE start\_station\_id = $1

ORDER BY weather\_type, departures DESC;





\--------------------------------------------------

Feature: Bad Weather Demand

Suggested route: /stations/bad-weather-demand

Source: station\_bad\_weather\_demand\_mv



SQL:



SELECT

&#x20;   start\_station\_id,

&#x20;   station\_name,

&#x20;   bad\_weather\_days\_above\_average,

&#x20;   avg\_excess\_departures

FROM station\_bad\_weather\_demand\_mv

WHERE start\_station\_id = $1;





\--------------------------------------------------

Feature: Station Demand Map / Heatmap

Suggested route: /stations/demand-map

Source: station, station\_bad\_weather\_demand\_mv



SQL:



SELECT

&#x20;   s.station\_id,

&#x20;   s.station\_name,

&#x20;   s.latitude,

&#x20;   s.longitude,

&#x20;   COALESCE(bwd.bad\_weather\_days\_above\_average, 0) AS bad\_weather\_days\_above\_average,

&#x20;   COALESCE(bwd.avg\_excess\_departures, 0) AS avg\_excess\_departures

FROM station s

LEFT JOIN station\_bad\_weather\_demand\_mv bwd

&#x20; ON s.station\_id = bwd.start\_station\_id;





\--------------------------------------------------

Feature: Explanation / Why This Prediction

Suggested route: /stations/prediction-reasons

Source: station\_peak\_hours\_mv, station\_bad\_weather\_demand\_mv



SQL:



SELECT

&#x20;   ph.start\_station\_id,

&#x20;   ph.station\_name,

&#x20;   ph.weather\_type,

&#x20;   ph.departure\_hour,

&#x20;   ph.departures,

&#x20;   bwd.bad\_weather\_days\_above\_average,

&#x20;   bwd.avg\_excess\_departures

FROM station\_peak\_hours\_mv ph

LEFT JOIN station\_bad\_weather\_demand\_mv bwd

&#x20; ON ph.start\_station\_id = bwd.start\_station\_id

WHERE ph.start\_station\_id = $1

ORDER BY ph.departures DESC;





==================================================

Notes

==================================================



The materialized views below were created for the optimized versions of the heavier queries:



\- station\_peak\_hours\_mv

\- route\_weather\_impact\_mv

\- station\_bad\_weather\_demand\_mv



Optimization results:



Q4:

Original runtime: 27 sec

Optimized runtime: 440 ms

View used: station\_peak\_hours\_mv



Q7:

Original runtime: 42 sec

Optimized runtime: 424 ms

View used: route\_weather\_impact\_mv



Q8:

Original runtime: 7 sec

Optimized runtime: 430 ms

View used: station\_bad\_weather\_demand\_mv



The dashboard queries currently use the base tables directly. The heavier station and route features use the materialized views above.

