WITH station_daily_departures AS (
    SELECT
        t.start_station_id,
        t.started_at::date AS ride_date,
        COUNT(*) AS departures,
        CASE
            WHEN w.precipitation > 0.10
              OR w.snow > 0
              OR ((w.tmax + w.tmin) / 2.0) < 32
              OR w.wind_speed > 15
            THEN 'bad_weather'
            ELSE 'good_weather'
        END AS weather_bucket
    FROM trip t
    JOIN daily_weather w
      ON t.started_at::date = w.weather_date
    GROUP BY
        t.start_station_id,
        t.started_at::date,
        CASE
            WHEN w.precipitation > 0.10
              OR w.snow > 0
              OR ((w.tmax + w.tmin) / 2.0) < 32
              OR w.wind_speed > 15
            THEN 'bad_weather'
            ELSE 'good_weather'
        END
),
station_baselines AS (
    SELECT
        start_station_id,
        AVG(departures) AS avg_daily_departures
    FROM station_daily_departures
    GROUP BY start_station_id
),
bad_weather_outperformance AS (
    SELECT
        sdd.start_station_id,
        COUNT(*) AS bad_weather_days_above_average,
        AVG(sdd.departures - sb.avg_daily_departures) AS avg_excess_departures
    FROM station_daily_departures sdd
    JOIN station_baselines sb
      ON sdd.start_station_id = sb.start_station_id
    WHERE sdd.weather_bucket = 'bad_weather'
      AND sdd.departures > sb.avg_daily_departures
    GROUP BY sdd.start_station_id
)
SELECT
    s.station_name,
    bwo.bad_weather_days_above_average,
    ROUND(bwo.avg_excess_departures::numeric, 2) AS avg_excess_departures
FROM bad_weather_outperformance bwo
JOIN station s
  ON bwo.start_station_id = s.station_id
ORDER BY
    bwo.bad_weather_days_above_average DESC,
    bwo.avg_excess_departures DESC
LIMIT 25;