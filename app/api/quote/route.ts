diff --git a/app/api/quote/route.ts b/app/api/quote/route.ts
index bb134ff..e3fc2bc 100644
--- a/app/api/quote/route.ts
+++ b/app/api/quote/route.ts
@@ -70,11 +70,26 @@ export async function POST(request: NextRequest) {
   // for the ALTER TABLE needed). Fold it into the free-text message field
   // for now so nothing is silently dropped, instead of inserting a column
   // that doesn't exist (which would fail the whole insert).
-  const messageWithAgentContext = agent_context
-    ? [message, `[Triton agent_context — move to real column once added]\n${JSON.stringify(agent_context)}`]
-        .filter(Boolean)
-        .join('\n\n')
-    : message;
+  // quote_requests.departure_date is a DATE column, but flexible-date forms
+  // (e.g. /plan "Flexible" -> "Spring 2027") send free text, which made
+  // Postgres reject the whole insert (22007). Keep only real YYYY-MM-DD
+  // dates in the column; preserve anything else in the message.
+  const rawDeparture = typeof departure_date === 'string' ? departure_date.trim() : '';
+  const isoDate = /^\d{4}-\d{2}-\d{2}/.exec(rawDeparture)?.[0];
+  const safeDepartureDate =
+    isoDate && !Number.isNaN(Date.parse(`${isoDate}T00:00:00Z`)) ? isoDate : null;
+  const timeframeNote =
+    rawDeparture && !safeDepartureDate ? `Travel timeframe: ${rawDeparture}` : null;
+
+  const messageWithAgentContext = [
+    timeframeNote,
+    message,
+    agent_context
+      ? `[Triton agent_context — move to real column once added]\n${JSON.stringify(agent_context)}`
+      : null,
+  ]
+    .filter(Boolean)
+    .join('\n\n') || null;
 
   try {
     const submitted_at = new Date().toISOString();
@@ -93,7 +108,7 @@ export async function POST(request: NextRequest) {
     // rather than requiring every caller to know about this column.
     const { error: insertError } = await supabase.from('quote_requests').insert([{
       first_name, last_name, email, phone,
-      trip_type, destination, departure_date,
+      trip_type, destination, departure_date: safeDepartureDate,
       travelers_adults: travelers_adults ?? 1,
       travelers_children: travelers_children ?? 0,
       budget, flexibility, message: messageWithAgentContext,
