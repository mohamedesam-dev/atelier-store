// Preload only in the isolated test server. Translate Neon HTTP requests into
// wire protocol queries against the temporary loopback PostgreSQL instance.
const pg = require("pg");
const url = new URL(process.env.DATABASE_URL);
if (
  url.hostname !== "localhost" ||
  url.username !== "atelier_test" ||
  url.pathname !== "/postgres" ||
  !process.env.ATELIER_QA
)
  throw Error("Test DB required");
url.hostname = "127.0.0.1";
const pool = new pg.Pool({ connectionString: url.href, allowExitOnIdle: true });
const original = global.fetch;
global.fetch = async (input, init) => {
  const headers = new Headers(init?.headers ?? input?.headers);
  if (!headers.has("neon-connection-string")) return original(input, init);
  const { query, params } = JSON.parse(
    typeof init?.body === "string" ? init.body : await input.text(),
  );
  try {
    const result = await pool.query({
      text: query,
      values: params,
      rowMode: headers.get("neon-array-mode") === "true" ? "array" : undefined,
      types: { getTypeParser: () => (value) => value },
    });
    return Response.json({
      rows: result.rows,
      fields: result.fields,
      rowCount: result.rowCount,
      command: result.command,
    });
  } catch (error) {
    return Response.json(
      { message: "Test query failed", code: error.code },
      { status: 400 },
    );
  }
};
