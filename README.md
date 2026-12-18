# Holy Land covert ops

A turn-based covert operations game set in Mandate Palestine, 1945 to 1948. Between missions you run the Haganah's politics. On missions you lead a four-person squad through isometric night raids.

Every map is assembled from shuffled blocks, so no two raids look the same. Named missions:

- **The depot raid**: take an arms cache from a British depot.
- **The refugee ship landing**: get immigrants off a beach.
- **The Atlit breakout**: free detainees from a fenced camp.

Random missions mix an objective (seize arms, free prisoners, sabotage) with a setting (town, coast, army camp) and a real place. The campaign offers a new one every quarter.

## Run it

```
npm install
npx playwright install chromium   # only needed for the tests
npm run dev                       # http://localhost:5173
```

`npm run build` writes the whole game to `dist/index.html`. That one file runs anywhere, with nothing else needed.

## Test it

```
npm test                 # smoke tests: missions, campaign, camera, phone
npm run bots -- all 8    # balance: bot win rates and the satisfying/frustrating ledger
```

See `CLAUDE.md` for the code layout and the design rules.
