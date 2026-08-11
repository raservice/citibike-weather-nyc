const express = require('express');
const cors = require('cors');
const config = require('./config');
const routes = require('./routes');

const app = express();
app.use(cors({
  origin: '*',
}));

// We use express to define our various API endpoints and
// provide their handlers that we implemented in routes.js
app.get('/author/:type', routes.author);
app.get('/stations', routes.stations);
app.get('/station/:station_id', routes.station);
app.get('/stations/weather_sensitivity', routes.weatherSensitivity);
app.get('/stations/peak_hours', routes.peakHoursByWeather);
app.get('/stations/bad_weather_demand', routes.badWeatherDemand);
app.get('/weather/monthly_summary', routes.monthlySummary);
app.get('/trips/duration_by_temp_band', routes.durationByTempBand);
app.get('/trips/hourly_pattern', routes.hourlyPattern);
app.get('/trips/rideable_type_by_weather', routes.rideableTypeByWeather);
app.get('/routes/popular', routes.popularRoutes);
app.get('/routes/weather_impact', routes.routeWeatherImpact);
app.get('/routes/estimate', routes.routeDetails);
app.get('/riders/behavior_by_weather', routes.riderBehaviorByWeather);
app.get('/riders/behaviour_by_weather', routes.riderBehaviorByWeather);

app.listen(config.server_port, () => {
  console.log(`Server running at http://${config.server_host}:${config.server_port}/`)
});

module.exports = app;
