SELECT
    start_station,
    end_station,
    good_weather_trips,
    bad_weather_trips,
    good_weather_avg_minutes,
    bad_weather_avg_minutes,
    pct_duration_increase
FROM route_weather_impact_mv
ORDER BY pct_duration_increase DESC NULLS LAST
LIMIT 25;