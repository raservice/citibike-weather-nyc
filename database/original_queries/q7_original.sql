WITH route_weather AS (
    SELECT
        t.start_station_id,
        t.end_station_id,
        CASE
            WHEN w.precipitation > 0.10
              OR w.snow > 0
              OR ((w.tmax + w.tmin) / 2.0) < 32
              OR w.wind_speed > 15
            THEN 'bad_weather'
            ELSE 'good_weather'
        END AS weather_bucket,
        EXTRACT(EPOCH FROM (t.ended_at - t.started_at)) / 60.0 AS duration_minutes
    FROM trip t
    JOIN daily_weather w
      ON t.started_at::date = w.weather_date
    WHERE t.start_station_id <> t.end_station_id
)
SELECT
    ss.station_name AS start_station,
    es.station_name AS end_station,
    COUNT(CASE WHEN weather_bucket = 'good_weather' THEN 1 END) AS good_weather_trips,
    COUNT(CASE WHEN weather_bucket = 'bad_weather' THEN 1 END) AS bad_weather_trips,
    ROUND(AVG(CASE WHEN weather_bucket = 'good_weather' THEN duration_minutes END)::numeric, 2)
        AS good_weather_avg_minutes,
    ROUND(AVG(CASE WHEN weather_bucket = 'bad_weather' THEN duration_minutes END)::numeric, 2)
        AS bad_weather_avg_minutes,
    ROUND(
        100.0 *
        (
            AVG(CASE WHEN weather_bucket = 'bad_weather' THEN duration_minutes END)
            -
            AVG(CASE WHEN weather_bucket = 'good_weather' THEN duration_minutes END)
        )
        / NULLIF(AVG(CASE WHEN weather_bucket = 'good_weather' THEN duration_minutes END), 0),
        1
    ) AS pct_duration_increase
FROM route_weather rw
JOIN station ss
  ON rw.start_station_id = ss.station_id
JOIN station es
  ON rw.end_station_id = es.station_id
WHERE duration_minutes BETWEEN 1 AND 180
GROUP BY ss.station_name, es.station_name
HAVING
    COUNT(CASE WHEN weather_bucket = 'good_weather' THEN 1 END) >= 50
    AND COUNT(CASE WHEN weather_bucket = 'bad_weather' THEN 1 END) >= 50
ORDER BY pct_duration_increase DESC NULLS LAST
LIMIT 25;