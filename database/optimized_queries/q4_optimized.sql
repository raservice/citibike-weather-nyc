SELECT
    station_name,
    weather_type,
    departure_hour,
    departures
FROM station_peak_hours_mv
ORDER BY departures DESC
LIMIT 50;