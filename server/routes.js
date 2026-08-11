const { Pool, types } = require('pg');
const config = require('./config.json')

// Override the default parsing for BIGINT (PostgreSQL type ID 20)
types.setTypeParser(20, val => parseInt(val, 10)); //DO NOT DELETE THIS

// Create PostgreSQL connection using database credentials provided in config.json
// Do not edit. If the connection fails, make sure to check that config.json is filled out correctly
const connection = new Pool({
  host: config.rds_host,
  user: config.rds_user,
  password: config.rds_password,
  port: config.rds_port,
  database: config.rds_db,
  ssl: {
    rejectUnauthorized: false,
  },
});
connection.connect((err) => err && console.log(err));

/******************
 * Basic Routes *
 ******************/

// Route 1: GET /author/:type
const author = async function(req, res) {
  const names = '';
  const pennkeys = '';

  if (req.params.type === 'name') {
    // res.json returns data back to the requester via an HTTP response
    res.json({ data: name });
  } else if (req.params.type === 'pennkey') {
    // TODO (TASK 2): edit the else if condition to check if the request parameter is 'pennkey' and if so, send back a JSON response with the pennkey
    res.json({ data: pennkey });
  } else {
    res.status(400).json({});
  }
}

// Route O.1: GET /stations
const stations = async function(req, res) {
  connection.query(`
    SELECT station_id, station_name, latitude, longitude
    FROM station
    ORDER BY station_name
  `, (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}

/********************************
 * STATION ROUTES *
 ********************************/

const station = async function(req, res) {

  const station_id = req.params.station_id;
  connection.query(`
    SELECT station_id, station_name, latitude, longitude
    FROM station
    WHERE station_id = $1
    `,
    [station_id],
     (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows[0] || {});
    }
  });
}

const weatherSensitivity = async function(req, res) {
  connection.query(`
    WITH station_daily_rides AS (
    SELECT
        t.start_station_id,
        t.started_at::date AS ride_date,
        COUNT(*) AS num_rides,
        AVG((w.tmax + w.tmin) / 2.0) AS avg_temp,
        MAX(w.precipitation) AS total_precip
    FROM trip t
    JOIN daily_weather w
      ON t.started_at::date = w.weather_date
    GROUP BY
        t.start_station_id,
        t.started_at::date
  ),
  weather_flag AS (
    SELECT
        *,
        CASE
            WHEN total_precip > 0.1 THEN 'bad_weather'
            ELSE 'good_weather'
        END AS weather_bucket
    FROM station_daily_rides
  )
  SELECT
    s.station_name,
    ROUND(AVG(CASE WHEN weather_bucket = 'good_weather' THEN num_rides END), 2) AS avg_rides_good_weather,
    ROUND(AVG(CASE WHEN weather_bucket = 'bad_weather' THEN num_rides END), 2) AS avg_rides_bad_weather,
    ROUND(
        AVG(CASE WHEN weather_bucket = 'good_weather' THEN num_rides END) -
        AVG(CASE WHEN weather_bucket = 'bad_weather' THEN num_rides END),
        2
    ) AS ridership_drop
  FROM weather_flag wf
  JOIN station s
  ON wf.start_station_id = s.station_id
  GROUP BY s.station_name
  HAVING COUNT(*) > 10
  ORDER BY ridership_drop DESC NULLS LAST
  LIMIT 20
    `,
     (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  })
}

const peakHoursByWeather = async function(req, res) {
  connection.query(`
    SELECT
      start_station_id,
      station_name,
      weather_type,
      departure_hour,
      departures
    FROM station_peak_hours_mv
    ORDER BY departures DESC
    LIMIT 50;
  `,
    (err, data) => {
      if (err) {
        console.log(err);
        res.json([]);
      } else {
        res.json(data.rows || []);
      }
    });
}

const badWeatherDemand = async function(req, res) {
  connection.query(`
    SELECT
      start_station_id,
      station_name,
      bad_weather_days_above_average,
      avg_excess_departures
    FROM station_bad_weather_demand_mv
    ORDER BY
      bad_weather_days_above_average DESC,
      avg_excess_departures DESC
    LIMIT 25;
  `,
    (err, data) => {
      if (err) {
        console.log(err);
        res.json([]);
      } else {
        res.json(data.rows || []);
      }
    });
}

const monthlySummary = async function(req, res) {
  connection.query(`
    SELECT
      month_start,
      total_days,
      bad_weather_days,
      pct_bad_weather_days,
      avg_monthly_temperature,
      total_monthly_precipitation,
      total_monthly_snow,
      avg_daily_ridership
    FROM monthly_summary_mv
    ORDER BY month_start;
  `,
    (err, data) => {
      if (err) {
        console.log(err);
        res.json([]);
      } else {
        res.json(data.rows || []);
      }
    });
}

const durationByTempBand = async function(req, res) {
  connection.query(`
    SELECT
      temp_band,
      num_trips,
      avg_duration_minutes,
      median_duration_minutes
    FROM duration_by_temp_band_mv
    ORDER BY temp_band;
  `,
    (err, data) => {
      if (err) {
        console.log(err);
        res.json([]);
      } else {
        res.json(data.rows || []);
      }
    });
}

const hourlyPattern = async function(req, res) {
    connection.query(`
    SELECT
      ride_hour,
      member_casual,
      trip_count,
      pct_of_rider_type_trips
    FROM hourly_pattern_mv
    ORDER BY ride_hour, member_casual;
  `,
    (err, data) => {
      if (err) {
        console.log(err);
        res.json([]);
      } else {
        res.json(data.rows || []);
      }
    });
}
const rideableTypeByWeather = async function(req, res) {
    connection.query(`
      SELECT
      CASE
          WHEN w.snow > 0 THEN 'snow'
          WHEN w.precipitation > 0.10 THEN 'rain'
          WHEN ((w.tmax + w.tmin) / 2.0) < 32 THEN 'cold'
          WHEN w.wind_speed > 15 THEN 'windy'
          ELSE 'normal'
      END AS weather_type,
      t.rideable_type,
      COUNT(*) AS total_trips
    FROM trip t
    JOIN daily_weather w
      ON t.started_at::date = w.weather_date
    GROUP BY
      CASE
          WHEN w.snow > 0 THEN 'snow'
          WHEN w.precipitation > 0.10 THEN 'rain'
          WHEN ((w.tmax + w.tmin) / 2.0) < 32 THEN 'cold'
          WHEN w.wind_speed > 15 THEN 'windy'
          ELSE 'normal'
      END,
      t.rideable_type
    ORDER BY weather_type, total_trips DESC;

      `,
      (err, data) => {
      if (err) {
        console.log(err);
        res.json({});
      } else {
        res.json(data.rows);
      }
  });
}

const popularRoutes = async function(req, res) {
  const limit = req.query.limit || 25;

  connection.query(`
    SELECT
      start_station_id,
      end_station_id,
      start_station,
      end_station,
      trip_count,
      avg_duration_minutes,
      median_duration_minutes
    FROM popular_routes_mv
    ORDER BY trip_count DESC
    LIMIT $1;
  `,
    [limit],
    (err, data) => {
      if (err) {
        console.log(err);
        res.json([]);
      } else {
        res.json(data.rows || []);
      }
    });
}

const routeWeatherImpact = async function(req, res) {
  const limit = req.query.limit || 25;

  connection.query(`
    SELECT
      start_station_id,
      end_station_id,
      start_station,
      end_station,
      good_weather_trips,
      bad_weather_trips,
      good_weather_avg_minutes,
      bad_weather_avg_minutes,
      pct_duration_increase
    FROM route_weather_impact_mv
    ORDER BY pct_duration_increase DESC NULLS LAST
    LIMIT $1;
  `,
    [limit],
    (err, data) => {
      if (err) {
        console.log(err);
        res.json([]);
      } else {
        res.json(data.rows || []);
      }
    });
}

const riderBehaviorByWeather = async function(req, res) {
  connection.query(`
    SELECT
      weather_type,
      member_casual,
      trip_count,
      avg_duration_minutes
    FROM rider_behavior_by_weather_mv
    ORDER BY weather_type, member_casual;
  `,
    (err, data) => {
      if (err) {
        console.log(err);
        res.json([]);
      } else {
        res.json(data.rows || []);
      }
    });
}

const routeDetails = async function(req, res) {
  const { start_station_id, end_station_id } = req.query;

  if (!start_station_id || !end_station_id) {
    res.status(400).json({ error: 'start_station_id and end_station_id are required' });
    return;
  }

  connection.query(`
    WITH route_trips AS (
      SELECT
        t.started_at,
        EXTRACT(epoch FROM t.ended_at - t.started_at) / 60.0 AS duration_minutes
      FROM trip t
      WHERE t.start_station_id = $1
        AND t.end_station_id = $2
        AND (EXTRACT(epoch FROM t.ended_at - t.started_at) / 60.0) BETWEEN 1 AND 180
    ),
    weather_joined AS (
      SELECT
        rt.duration_minutes,
        CASE
          WHEN w.precipitation > 0.10 OR w.snow > 0 THEN 'bad_weather'
          ELSE 'good_weather'
        END AS weather_bucket
      FROM route_trips rt
      JOIN daily_weather w ON rt.started_at::date = w.weather_date
    )
    SELECT
      COUNT(*) AS trip_count,
      ROUND(AVG(duration_minutes)::numeric, 2) AS avg_duration_minutes,
      ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY duration_minutes)::numeric, 2) AS median_duration_minutes,
      ROUND(AVG(CASE WHEN weather_bucket = 'good_weather' THEN duration_minutes END)::numeric, 2) AS good_weather_avg_minutes,
      ROUND(AVG(CASE WHEN weather_bucket = 'bad_weather' THEN duration_minutes END)::numeric, 2) AS bad_weather_avg_minutes
    FROM weather_joined;
  `,
    [start_station_id, end_station_id],
    (err, data) => {
      if (err) {
        console.log(err);
        res.json({});
      } else {
        res.json(data.rows[0] || {});
      }
    });
}

module.exports = {
  author,
  stations,
  station,
  weatherSensitivity,
  peakHoursByWeather,
  badWeatherDemand,
  monthlySummary,
  durationByTempBand,
  hourlyPattern,
  rideableTypeByWeather,
  popularRoutes,
  routeWeatherImpact,
  riderBehaviorByWeather,
  routeDetails
}
