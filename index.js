const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const { isValidStateAbbreviation } = require('usa-state-validator');
const dotenv = require('dotenv');

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

app.get('/', (req, res) => {
  res.sendFile('public/Customers.html', { root: __dirname });
});

app.get('/api/zips', async (req, res) => {
  console.log('Attempting to get all Zips');

  const { data, error } = await supabase.from('zips').select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to retrieve your data',
    });
  } else {
    console.log(`Recieved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.get('/api/policies', async (req, res) => {
  console.log('Attempting to get all policies');

  const { data, error } = await supabase.from('policy').select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to retrieve your data',
    });
  } else {
    console.log(`Recieved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.get('/api/forecast', async (req, res) => {
  const {data: zips, error} = await supabase.from('zips').select('zip, lat, long, pct_pre1940')
  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    return res.json({
      message: 'An error occurred when attempting to retrieve your data',
    });
  }
  const lats = zips.map(p => p.lat).join(',');
  const longs = zips.map(p => p.long).join(',');

  const url = `https://api.open-meteo.com/v1/forecast?` +
    `latitude=${lats}&longitude=${longs}` +
    `&daily=temperature_2m_min,temperature_2m_max,snowfall_sum,weather_code` +
    `&temperature_unit=fahrenheit&precipitation_unit=inch` +
    `&timezone=auto&forecast_days=7`;
  console.log(url);

  const response = await fetch(url);
  if (!response.ok) {
    console.log(await response.text());
    res.statusCode = 500;
    return res.json({ message: 'Request failed' });
  }
  const result = await response.json();

  const array = [];
  for (let i = 0; i < zips.length; i++) {
    const daily = result[i].daily;
    const z = zips[i];
    for (let j = 0; j < daily.time.length; j++) {
      const t2min = daily.temperature_2m_min[j];
      const t2max = daily.temperature_2m_max[j];
      const snowsum = daily.snowfall_sum[j];
      const wc = daily.weather_code[j];

      let hazard = 0;
      if (t2min <= 20) {
        hazard += 3;
      } if (t2min < 32 && t2max > 32) {
        hazard += 2;
      } if (snowsum > 0) {
        hazard += Math.min(snowsum, 5);
      } if ([56, 57, 66, 67].includes(wc)) {
        hazard += 4;
      }
      const score = Math.round((hazard * (1 + z.pct_pre1940) * 10)) / 10;
      const date = daily.time[j];

      array.push({ zip: z.zip, date: date, score: score });
    }
  }
  res.json(array);
});

app.post('/api/risk_scores', async (req, res) => {
  console.log('Attempting to add Risk Score');
  console.log(`Request: ${JSON.stringify(req.body)}`);

  if (!Array.isArray(req.body)) {
    res.statusCode = 400;
    return res.json({
      message: 'An error occurred',
    });
  }

  const { data, error } = await supabase
    .from('risk_scores')
    .upsert(req.body)
    .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to save your data',
    });
  } else {
    console.log(`Saved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.get('/api/risk_scores', async (req, res) => {
  console.log('Attempting to get all risk scores');

  const { data, error } = await supabase.from('risk_scores').select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to retrieve your data',
    });
  } else {
    console.log(`Recieved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.listen(port, () => {
  console.log(`App is available on port: ${port}`);
});
