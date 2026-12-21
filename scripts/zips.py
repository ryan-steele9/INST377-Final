import pandas as pd
from geopy.distance import geodesic

df = pd.read_csv("/Users/ryansteele/Downloads/2024_Gaz_zcta_national.txt", sep='\t', dtype={'GEOID': str})

df.columns = df.columns.str.strip()
df = df[['GEOID', 'INTPTLAT', 'INTPTLONG']]
df = df.rename(columns={
    'GEOID': 'zip',
    'INTPTLAT': 'lat',
    'INTPTLONG': 'long'
})

boston_coords = (42.3601, -71.0589)

df['dist'] = df.apply(
    lambda row: geodesic(
        (row['lat'], row['long']),
        boston_coords
    ).miles,
    axis=1
)

boston = df[df['dist'] <= 10]

boston.to_csv('/Users/ryansteele/INST377-Final/data/zips.csv', index=False)