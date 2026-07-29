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