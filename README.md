# Service usage dashboard

This page gives an operations lead a quick view of service error rate, request volume, and cost for October 1–30, 2026. Use the service menu to filter the three summary numbers. The table keeps all services visible and puts the highest error rate first.

## Run it

Install dependencies once, then start the app:

```sh
npm install
npm start
```

Open `http://localhost:3000`. The start command builds the React page and runs the Express API.

Run the data cleaning checks with:

```sh
npm test
```

## Data handling

- An exact duplicate row is counted once.
- Missing latency values stay missing and are left out of latency averages.
- The negative cost is left out of cost totals.
- **Assumption:** the October 19 row labeled `Payments-API` is counted as `web-gateway`. Its traffic, latency, and cost fit that service, and a `payments-api` row already exists for that date.
