import numpy as np
import pandas as pd

SEED = 34
N = 1000

rng = np.random.default_rng(SEED)

zips = pd.read_csv("data/zips.csv", dtype={"zip":str})

total = zips['total_units'].sum()
weights = zips['total_units'] / total

policy_zips = rng.choice(zips["zip"], size=N, p=weights)
year_built = rng.integers(1900, 2025, size=N)
value = np.round(rng.lognormal(np.log(450_000), 0.35, size=N), 3)
policy_num = np.arange(1, N + 1)


dict = {
    "zip": policy_zips,
    "policy_num": policy_num,
    "year_built": year_built,
    "insured_value": value,
    
}
df = pd.DataFrame(dict)

df.to_csv("data/policy.csv", index=False)