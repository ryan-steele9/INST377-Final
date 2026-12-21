import requests as r
import pandas as pd
from dotenv import load_dotenv
import os

base_url = "https://api.census.gov/data/2024/acs/acs5"

load_dotenv()

params = {
    'get': "NAME,B25002_001E,B25002_003E,B25034_001E,B25034_011E",
    'for': "zip code tabulation area:*",
    'key': os.getenv("CENSUS_KEY")
}

response = r.get(base_url, params=params)
print(response.status_code)
if response.status_code != 200:
    print(response.text)

rows = response.json()
df = pd.DataFrame(rows[1:], columns=rows[0])

df = df.rename(columns={
    "zip code tabulation area": "zip",
    "B25002_001E": "total_units",
    "B25002_003E": "vacant_units",
    "B25034_001E": "yb_total",
    "B25034_011E": "yb_pre1940"
})

df[["total_units", "vacant_units", "yb_total", "yb_pre1940"]] = df[
    ["total_units", "vacant_units", "yb_total", "yb_pre1940"]
    ].apply(pd.to_numeric)

zips = pd.read_csv("data/zips.csv", dtype={"zip":str})
zips = zips.merge(df, on="zip", how="inner")

zips['pct_pre1940'] = zips['yb_pre1940'] / zips['yb_total']
zips['vacancy_rate'] = zips['vacant_units'] / zips['total_units']

zips.to_csv('/Users/ryansteele/INST377-Final/data/zips.csv', index=False)