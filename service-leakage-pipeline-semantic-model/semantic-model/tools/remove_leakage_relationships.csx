// Tabular Editor (2 or 3) C# script: delete EVERY relationship that touches a leakage table,
// so leakage-model-v2.tmdl can then add the 6 correct ones without "ambiguous paths".
//
// Run: Power BI Desktop -> External Tools -> Tabular Editor (or connect TE to the model)
//      -> C# Script tab -> paste -> Run (F5) -> Save (Ctrl+S) to write the change to the model.
// Then: TMDL view -> paste leakage-model-v2.tmdl -> Apply.
//
// It only deletes relationships; tables, columns and measures are not touched.
// Relationships between the other model tables (e.g. Fact Billing -> Dim Date) are kept.

var leakageTables = new[] {
    "FactServiceLeakage",
    "DimLeakageReason",
    "DimBuPrefixMap",
    "DimServiceEpisodes",
    "DimDate - LeakageServiceDate"
};

var toDelete = Model.Relationships
    .Where(r => leakageTables.Contains(r.FromTable.Name) || leakageTables.Contains(r.ToTable.Name))
    .ToList();

var report = string.Join("\n", toDelete.Select(r =>
    "'" + r.FromTable.Name + "'[" + r.FromColumn.Name + "]  ->  '" + r.ToTable.Name + "'[" + r.ToColumn.Name + "]"
    + (r.IsActive ? "" : "  (inactive)")));

foreach (var r in toDelete) r.Delete();

Info(toDelete.Count == 0
    ? "No relationship touches the leakage tables. Nothing deleted."
    : "Deleted " + toDelete.Count + " relationship(s):\n\n" + report
      + "\n\nSave the model (Ctrl+S), then apply leakage-model-v2.tmdl in the TMDL view.");
