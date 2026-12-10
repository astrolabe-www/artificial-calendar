const METEO_COORD_URL = "https://geocoding-api.open-meteo.com/v1/search";

const NYC = {
  name: "New York City",
  lat: 40.731266,
  lon: -73.997060,
  tz: -4,
};

function getUtcOffset(timeZone, date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    timeZoneName: "longOffset",
  }).formatToParts(date);

  const offset = parts.find(p => p.type === "timeZoneName")?.value;

  if (offset === "GMT") return 0;

  const match = offset.match(/^GMT([+-])(\d{2}):(\d{2})$/);
  if (!match) throw new Error(`Could not parse offset: ${offset}`);

  const [, sign, hours, minutes] = match;

  return (
    (sign === '+' ? 1 : -1) *
    (Number(hours) * 60 + Number(minutes)) / 60
  );
}

async function getCityLatLon(cityName) {
  const params = {
    name: cityName,
    count: 10,
    language: "en",
    format: "json"
  };

  const queryString = new URLSearchParams(params).toString();
  const mRes = await fetch(`${METEO_COORD_URL}?${queryString}`);
  const cityData = await mRes.json();

  return {
    name: cityData?.results?.[0]?.name ?? NYC.name,
    lat: cityData?.results?.[0]?.latitude ?? NYC.lat,
    lon: cityData?.results?.[0]?.longitude ?? NYC.lon,
    tz: getUtcOffset(cityData?.results?.[0]?.timezone ?? NYC.tz),
  }
}

export { getCityLatLon };
