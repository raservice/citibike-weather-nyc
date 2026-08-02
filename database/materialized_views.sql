DROP MATERIALIZED VIEW IF EXISTS station_peak_hours_mv;
DROP MATERIALIZED VIEW IF EXISTS route_weather_impact_mv;
DROP MATERIALIZED VIEW IF EXISTS station_bad_weather_demand_mv;

CREATE MATERIALIZED VIEW station_peak_hours_mv AS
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
    rh.start_station_id,
    s.station_name,
    rh.weather_type,
    rh.departure_hour,
    rh.departures
FROM ranked_hours rh
JOIN station s
  ON rh.start_station_id = s.station_id
WHERE rh.hour_rank = 1;


CREATE MATERIALIZED VIEW route_weather_impact_mv AS
WITH route_weather AS (
    SELECT
        t.start_station_id,
        t.end_station_id,
        CASE
            WHEN w.precipitation > 0.10
              OR w.snow > 0
            THEN 'bad_weather'
            ELSE 'good_weather'
        END AS weather_bucket,
        EXTRACT(EPOCH FROM (t.ended_at - t.started_at)) / 60.0 AS duration_minutes
    FROM trip t
    JOIN daily_weather w
      ON t.started_at::date = w.weather_date
    WHERE t.start_station_id <> t.end_station_id
      AND EXTRACT(EPOCH FROM (t.ended_at - t.started_at)) / 60.0 BETWEEN 1 AND 180
)
SELECT
    rw.start_station_id,
    rw.end_station_id,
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
GROUP BY
    rw.start_station_id,
    rw.end_station_id,
    ss.station_name,
    es.station_name
HAVING
    COUNT(CASE WHEN weather_bucket = 'good_weather' THEN 1 END) >= 50
    AND COUNT(CASE WHEN weather_bucket = 'bad_weather' THEN 1 END) >= 50;


CREATE MATERIALIZED VIEW station_bad_weather_demand_mv AS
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
    bwo.start_station_id,
    s.station_name,
    bwo.bad_weather_days_above_average,
    ROUND(bwo.avg_excess_departures::numeric, 2) AS avg_excess_departures
FROM bad_weather_outperformance bwo
JOIN station s
  ON bwo.start_station_id = s.station_id;


-- Additional Dashboard Materialized Views


DROP MATERIALIZED VIEW IF EXISTS popular_routes_mv;

CREATE MATERIALIZED VIEW popular_routes_mv AS
WITH route_summary AS (
    SELECT
        t.start_station_id,
        t.end_station_id,
        COUNT(*) AS trip_count,
        AVG(EXTRACT(EPOCH FROM (t.ended_at - t.started_at)) / 60.0) AS avg_minutes,
        PERCENTILE_CONT(0.5) WITHIN GROUP (
            ORDER BY EXTRACT(EPOCH FROM (t.ended_at - t.started_at)) / 60.0
        ) AS median_minutes
    FROM trip t
    WHERE t.start_station_id <> t.end_station_id
      AND EXTRACT(EPOCH FROM (t.ended_at - t.started_at)) / 60.0 BETWEEN 1 AND 180
    GROUP BY t.start_station_id, t.end_station_id
)
SELECT
    rs.start_station_id,
    rs.end_station_id,
    ss.station_name AS start_station,
    es.station_name AS end_station,
    rs.trip_count,
    ROUND(rs.avg_minutes::numeric, 2) AS avg_duration_minutes,
    ROUND(rs.median_minutes::numeric, 2) AS median_duration_minutes
FROM route_summary rs
JOIN station ss
  ON rs.start_station_id = ss.station_id
JOIN station es
  ON rs.end_station_id = es.station_id;


DROP MATERIALIZED VIEW IF EXISTS duration_by_temp_band_mv;

CREATE MATERIALIZED VIEW duration_by_temp_band_mv AS
WITH trip_weather AS (
    SELECT
        FLOOR((((w.tmax + w.tmin) / 2.0) / 10.0)) * 10 AS temp_band,
        EXTRACT(EPOCH FROM (t.ended_at - t.started_at)) / 60.0 AS duration_minutes
    FROM trip t
    JOIN daily_weather w
      ON t.started_at::date = w.weather_date
    WHERE EXTRACT(EPOCH FROM (t.ended_at - t.started_at)) / 60.0 BETWEEN 1 AND 180
)
SELECT
    temp_band,
    COUNT(*) AS num_trips,
    ROUND(AVG(duration_minutes)::numeric, 2) AS avg_duration_minutes,
    ROUND(
        PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY duration_minutes)::numeric,
        2
    ) AS median_duration_minutes
FROM trip_weather
GROUP BY temp_band;


DROP MATERIALIZED VIEW IF EXISTS rider_behavior_by_weather_mv;

CREATE MATERIALIZED VIEW rider_behavior_by_weather_mv AS
SELECT
    CASE
        WHEN w.snow > 0 THEN 'snow'
        WHEN w.precipitation > 0.10 THEN 'rain'
        WHEN ((w.tmax + w.tmin) / 2.0) < 32 THEN 'cold'
        WHEN w.wind_speed > 15 THEN 'windy'
        ELSE 'normal'
    END AS weather_type,
    t.member_casual,
    COUNT(*) AS trip_count,
    ROUND(
        AVG(EXTRACT(EPOCH FROM (t.ended_at - t.started_at)) / 60.0)::numeric,
        2
    ) AS avg_duration_minutes
FROM trip t
JOIN daily_weather w
  ON t.started_at::date = w.weather_date
WHERE EXTRACT(EPOCH FROM (t.ended_at - t.started_at)) / 60.0 BETWEEN 1 AND 180
GROUP BY
    CASE
        WHEN w.snow > 0 THEN 'snow'
        WHEN w.precipitation > 0.10 THEN 'rain'
        WHEN ((w.tmax + w.tmin) / 2.0) < 32 THEN 'cold'
        WHEN w.wind_speed > 15 THEN 'windy'
        ELSE 'normal'
    END,
    t.member_casual;


DROP MATERIALIZED VIEW IF EXISTS hourly_pattern_mv;

CREATE MATERIALIZED VIEW hourly_pattern_mv AS
SELECT
    EXTRACT(HOUR FROM started_at)::int AS ride_hour,
    member_casual,
    COUNT(*) AS trip_count,
    ROUND(
        100.0 * COUNT(*)
        / SUM(COUNT(*)) OVER (PARTITION BY member_casual),
        2
    ) AS pct_of_rider_type_trips
FROM trip
GROUP BY
    EXTRACT(HOUR FROM started_at),
    member_casual;


DROP MATERIALIZED VIEW IF EXISTS monthly_summary_mv;

CREATE MATERIALIZED VIEW monthly_summary_mv AS
WITH daily_conditions AS (
    SELECT
        w.weather_date,
        DATE_TRUNC('month', w.weather_date)::date AS month_start,
        COUNT(t.ride_id) AS daily_rides,
        ((w.tmax + w.tmin) / 2.0) AS avg_temp,
        w.precipitation,
        w.snow,
        w.wind_speed,
        CASE
            WHEN w.precipitation > 0.10
              OR w.snow > 0
              OR ((w.tmax + w.tmin) / 2.0) < 32
              OR w.wind_speed > 15
            THEN 1
            ELSE 0
        END AS bad_weather_day
    FROM daily_weather w
    LEFT JOIN trip t
      ON t.started_at::date = w.weather_date
    GROUP BY
        w.weather_date,
        w.tmax,
        w.tmin,
        w.precipitation,
        w.snow,
        w.wind_speed
)
SELECT
    month_start,
    COUNT(*) AS total_days,
    SUM(bad_weather_day) AS bad_weather_days,
    ROUND(100.0 * SUM(bad_weather_day) / COUNT(*), 1) AS pct_bad_weather_days,
    ROUND(AVG(avg_temp)::numeric, 1) AS avg_monthly_temperature,
    ROUND(SUM(precipitation)::numeric, 2) AS total_monthly_precipitation,
    ROUND(SUM(snow)::numeric, 2) AS total_monthly_snow,
    ROUND(AVG(daily_rides)::numeric, 1) AS avg_daily_ridership
FROM daily_conditions
GROUP BY month_start;


-- Permissions for backend guest user

GRANT SELECT ON popular_routes_mv TO cis550_guest;
GRANT SELECT ON duration_by_temp_band_mv TO cis550_guest;
GRANT SELECT ON rider_behavior_by_weather_mv TO cis550_guest;
GRANT SELECT ON hourly_pattern_mv TO cis550_guest;
GRANT SELECT ON monthly_summary_mv TO cis550_guest;