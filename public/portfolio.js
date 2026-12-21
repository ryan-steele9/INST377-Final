function getTier(score) {
    if (score < 3) {
        return 'Low';
    }
    else if (score < 10) {
        return 'Moderate';
    }
    else {
        return 'High';
    }
}

async function loadPortfolio() {
    const response = await fetch('/api/policies');
    const policies = await response.json();

    const response2 = await fetch('/api/risk_scores');
    const scores = await response2.json();

    const today = new Date().toLocaleDateString('en-CA')

    const todayScores = scores.filter(s => s.date === today);

    const lookup = {};
    for (const s of todayScores) {
        lookup[s.zip] = s.score;
    }

    const totals = { Low: 0, Moderate: 0, High: 0 };
    const highRisk = [];
    const allScored = [];

    for (const p of policies) {
        const score = lookup[p.zip] ?? 0;
        const tier = getTier(score);
        if (tier === 'High') {
            highRisk.push({ ...p, score })
        }
        allScored.push({ ...p, score });
        totals[tier] += p.insured_value;
    }

    const data = {
        labels: ['Low', 'Moderate', 'High'],
        datasets: [{ 
            label: 'Insured value ($)',
            data: [totals.Low, totals.Moderate, totals.High],
            backgroundColor: ['#2e7d32', '#f57c00', '#c62828'] 
        }]
    }
    const chart = new Chart(document.getElementById('tierChart'), { type: 'bar', data })


    const top = allScored.sort((a, b) => b.score - a.score || b.insured_value - a.insured_value).slice(0, 25)
    const tbody = document.getElementById('rows');
    for (const p of top) {
        const tr = document.createElement('tr');

        const policy_id = document.createElement('td');
        policy_id.textContent = p.policy_num;

        const zip = document.createElement('td');
        zip.textContent = p.zip;
        
        const year_built = document.createElement('td');
        year_built.textContent = p.year_built;
        
        const value = document.createElement('td');
        value.textContent = p.insured_value.toLocaleString('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0
        });

        const score = document.createElement('td');
        score.textContent = p.score;

        tr.appendChild(policy_id);
        tr.appendChild(zip);
        tr.appendChild(year_built);
        tr.appendChild(value);
        tr.appendChild(score);
        tbody.appendChild(tr);
    }

    document.getElementById('summary').textContent = 
        `${highRisk.length} policies at high risk today. Total insured value in high risk policies (today): ${totals.High.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })}.`

}

loadPortfolio();