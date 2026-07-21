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
      res.json(data.rows[0] || {});
    }
  })
}


module.exports = {
  author,
  stations,
  song,
  album,
  albums,
  album_songs,
  top_songs,
  top_albums,
  search_songs,
  entrance_songs
}
