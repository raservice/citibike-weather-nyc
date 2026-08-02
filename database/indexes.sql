CREATE INDEX IF NOT EXISTS idx_trip_started_at
ON trip(started_at);

CREATE INDEX IF NOT EXISTS idx_trip_start_station
ON trip(start_station_id);

CREATE INDEX IF NOT EXISTS idx_trip_end_station
ON trip(end_station_id);

CREATE INDEX IF NOT EXISTS idx_trip_start_end
ON trip(start_station_id, end_station_id);

CREATE INDEX IF NOT EXISTS idx_daily_weather_date
ON daily_weather(weather_date);

CREATE INDEX IF NOT EXISTS idx_trip_started_date
ON trip ((started_at::date));





CREATE INDEX IF NOT EXISTS idx_station_peak_hours_mv_station
ON station_peak_hours_mv(start_station_id);

CREATE INDEX IF NOT EXISTS idx_station_peak_hours_mv_weather
ON station_peak_hours_mv(weather_type);

CREATE INDEX IF NOT EXISTS idx_route_weather_impact_mv_route
ON route_weather_impact_mv(start_station_id, end_station_id);

CREATE INDEX IF NOT EXISTS idx_route_weather_impact_mv_pct
ON route_weather_impact_mv(pct_duration_increase DESC);

CREATE INDEX IF NOT EXISTS idx_station_bad_weather_demand_mv_station
ON station_bad_weather_demand_mv(start_station_id);



-- Additional Dashboard Materialized View Indexes

CREATE INDEX IF NOT EXISTS idx_popular_routes_mv_trip_count
ON popular_routes_mv(trip_count DESC);

CREATE INDEX IF NOT EXISTS idx_popular_routes_mv_route
ON popular_routes_mv(start_station_id, end_station_id);

CREATE INDEX IF NOT EXISTS idx_duration_by_temp_band_mv_temp
ON duration_by_temp_band_mv(temp_band);

CREATE INDEX IF NOT EXISTS idx_rider_behavior_by_weather_mv_weather
ON rider_behavior_by_weather_mv(weather_type, member_casual);

CREATE INDEX IF NOT EXISTS idx_hourly_pattern_mv_hour
ON hourly_pattern_mv(ride_hour, member_casual);

CREATE INDEX IF NOT EXISTS idx_monthly_summary_mv_month
ON monthly_summary_mv(month_start);