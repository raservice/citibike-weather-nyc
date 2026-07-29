SELECT
    station_name,
    bad_weather_days_above_average,
    avg_excess_departures
FROM station_bad_weather_demand_mv
ORDER BY
    bad_weather_days_above_average DESC,
    avg_excess_departures DESC
LIMIT 25;