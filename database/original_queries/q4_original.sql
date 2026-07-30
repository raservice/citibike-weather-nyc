WITH hourly_station_demand AS (
    SELECT
        t.start_station_id,
        EXTRACT(HOUR FROM t.started_at)::int AS departure_hour,
        CASE
            WHEN w.snow > 0 THEN 'snow'
            WHEN w.precipitation > 0.10 THEN 'rain'
            WHEN ((w.tmax + w.tmin) / 2.0) < 32 THEN 'cold'
            WHEN w.wind_speed > 15 THEN 'windy'
            ELSE 'normal'
        END AS weather_type,
        COUNT(*) AS departures
    FROM trip t
    JOIN daily_weather w
      ON t.started_at::date = w.weather_date
    GROUP BY
        t.start_station_id,
        EXTRACT(HOUR FROM t.started_at),
        CASE
            WHEN w.snow > 0 THEN 'snow'
            WHEN w.precipitation > 0.10 THEN 'rain'
            WHEN ((w.tmax + w.tmin) / 2.0) < 32 THEN 'cold'
            WHEN w.wind_speed > 15 THEN 'windy'
            ELSE 'normal'
        END
),
ranked_hours AS (
    SELECT
        start_station_id,
        weather_type,
        departure_hour,
        departures,
        ROW_NUMBER() OVER (
            PARTITION BY start_station_id, weather_type
            ORDER BY departures DESC, departure_hour
        ) AS hour_rank
    FROM hourly_station_demand
)
SELECT
    s.station_name,
    rh.weather_type,
    rh.departure_hour,
    rh.departures
FROM ranked_hours rh
JOIN station s
  ON rh.start_station_id = s.station_id
WHERE rh.hour_rank = 1
ORDER BY rh.departures DESC
LIMIT 50;